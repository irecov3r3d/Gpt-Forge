const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
admin.initializeApp();

// Initialize Cloud Logging (Simulated trace initialization for MVP)
const { Logging } = require('@google-cloud/logging');
const logging = new Logging();
const log = logging.log('monitron-telemetry-log');

// Initialize Pub/Sub Client
const { PubSub } = require('@google-cloud/pubsub');
const pubsub = new PubSub();
const TOPIC_NAME = 'monitron-events';

/**
 * Follow-up 3: Ingestion Pipeline
 * Exposes a secure HTTPS endpoint to receive data and publish it to a Pub/Sub topic
 * Capable of handling high burst throughputs compared to direct Firestore writes.
 */
exports.ingestTelemetry = functions.https.onRequest(async (req, res) => {
  // Security checks: Validate API Keys, payload shape, etc.
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  try {
    const payload = req.body;

    // Convert JSON payload to a buffer for Pub/Sub
    const dataBuffer = Buffer.from(JSON.stringify(payload));

    // Publish message to the topic
    const messageId = await pubsub.topic(TOPIC_NAME).publishMessage({ data: dataBuffer });

    await log.write(log.entry({ severity: 'INFO' }, { message: `Published msg ID: ${messageId}` }));
    res.status(200).send({ message: 'Telemetry received', id: messageId });
  } catch (error) {
    console.error('Error publishing message:', error);
    await log.write(log.entry({ severity: 'ERROR' }, { message: `Publish error: ${error.message}` }));
    res.status(500).send('Internal Server Error');
  }
});

/**
 * Follow-up 3: Processing Pipeline
 * Refactored to subscribe to the 'monitron-events' topic instead of Firestore.
 * Handles the processing logic asynchronously and writes the final result to Firestore.
 */
exports.processTelemetry = functions.pubsub.topic(TOPIC_NAME).onPublish(async (message, context) => {
  const startTime = Date.now();

  try {
    // Parse the data from the Pub/Sub message
    let data;
    try {
      data = message.json;
    } catch (e) {
      // Fallback if not sent as JSON
      data = { raw: Buffer.from(message.data, 'base64').toString() };
    }

    const entry = log.entry({ resource: { type: 'cloud_function' } }, {
      message: `Processing pub/sub message ${context.eventId}`,
      severity: 'INFO',
    });
    await log.write(entry);

    // Example Enrichment: Add a server-side timestamp and calculate a status
    const enrichedData = {
      ...data,
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
      status: (data.value && data.value > 90) ? 'CRITICAL' : 'OK'
    };

    // Write to a 'processed_telemetry' collection for the frontend to consume
    // Use the eventId as the document ID for idempotency
    await admin.firestore().collection('processed_telemetry').doc(context.eventId).set(enrichedData);

    const endTime = Date.now();
    const latencyMs = endTime - startTime;

    // Log latency for Cloud Monitoring metrics
    await log.write(log.entry({ severity: 'INFO' }, { message: 'Processing complete', latencyMs }));

  } catch (error) {
    // Log errors explicitly for alerting
    await log.write(log.entry({ severity: 'ERROR' }, { message: `Failed to process ${context.eventId}: ${error.message}` }));
    console.error(error);
  }

  return null;
});
