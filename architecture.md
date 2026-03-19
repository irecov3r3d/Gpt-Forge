# Modular Autonomous System Ecosystem (v.1) - Free Tier Architecture Report

**Core Goal:** Implement the full v.1 functionality with zero subscription cost, maximizing the use of Firebase, Google Cloud Free Tier, and Google Workspace features.

This report contrasts a Google-Only solution (Path A) with a non-Google alternative (Path B) for each of the 12 systems, using a "Tree and Branch of Thought" model to evaluate trade-offs.

## 1: Chrome Automation Engine (CAE)
* **Original Function:** Browser Automation/Capture
* **Path A: Google-Only Free Tier (Preferred):** Use a custom Workspace Add-on or Web App to perform in-browser automation limited to Google Workspace apps, with state synced via **Firestore**.
  * **Tree of Thought:** How do we automate securely without third-party extensions?
  * **Branch 1 (Components):** Google Apps Script (GAS) provides native hooks into Docs/Sheets/Drive.
  * **Branch 2 (Data Flow):** User action in Workspace UI -> GAS trigger -> Update Firestore document -> Triggers other system components.
  * **Trade-offs:** Highly secure and integrated, but limits automation *strictly* to the Google ecosystem, lacking generalized web scraping capabilities.
* **Path B: Non-Google Free Tier (Contrast):** Headless browser automation running on a free-tier **GitHub Runner** (limited minutes) using GitHub Actions + Playwright.
  * **Trade-offs:** Offers generalized web automation but suffers from CI/CD queue latency and hard limits on execution minutes per month.

## 2: LocalAI Agent (LAI)
* **Original Function:** Local LLM Inference/Voice
* **Path A: Google-Only Free Tier (Preferred):** Replace local Ollama with **Gemini API** for all conversational and control-flow inference, run inside a **Cloud Function** (free invocation limits).
  * **Tree of Thought:** How do we maintain cognitive capabilities without local hardware or paid APIs?
  * **Branch 1 (Components):** Gemini API (Free Tier) wrapped in an HTTP-triggered Cloud Function.
  * **Branch 2 (Data Flow):** Client sends prompt -> Cloud Function -> Gemini API -> Cloud Function formats response -> Client.
  * **Trade-offs:** Zero hardware requirement and extremely fast. However, it sacrifices the "privacy-first" local execution model and introduces dependency on Google's acceptable use policies.
* **Path B: Non-Google Free Tier (Contrast):** Use free-tier endpoints for hosted LLMs (e.g., **Hugging Face Inference API / Replicate Free Tier**), with a simple Python wrapper on a **Render Free Instance**.
  * **Trade-offs:** More open-source model options, but highly prone to cold starts and rate limits on free-tier hosting.

## 3: WebTask Orchestrator (WTO)
* **Original Function:** Web Scraping/Queue
* **Path A: Google-Only Free Tier (Preferred):** HTTP-triggered **Cloud Functions** executing simple, short-lived Playwright/Puppeteer scripts for limited scraping. **Firestore** collections replace Redis as the persistent job queue and status tracker.
  * **Tree of Thought:** How do we orchestrate background tasks serverlessly?
  * **Branch 1 (Components):** Firestore acts as the state machine (Queue). Cloud Functions act as the ephemeral workers.
  * **Branch 2 (Data Flow):** System adds task to Firestore `queue` collection -> Cloud Function triggers on `onCreate` -> Function executes Puppeteer (headless) -> Updates Firestore document to `completed` or `failed`.
  * **Trade-offs:** Excellent scalability within free limits. However, Cloud Functions have maximum execution timeouts (e.g., 9 minutes), preventing long-running scrape jobs.
* **Path B: Non-Google Free Tier (Contrast):** Host a simple worker container on a **Railway** or **Render** free-tier service (limited resources/uptime) using Python/Playwright.
  * **Trade-offs:** Allows for longer-running tasks, but free tiers often spin down after inactivity, causing massive cold starts.

## 4: Idea2App Core (I2A)
* **Original Function:** Project Scaffolding/Generation
* **Path A: Google-Only Free Tier (Preferred):** Host templates in **Cloud Storage**. Use an HTTP-triggered **Cloud Function** (Python) to run the Copier engine and write generated code back to Cloud Storage.
  * **Tree of Thought:** How do we generate and store code artifacts without a dedicated server?
  * **Branch 1 (Components):** Cloud Storage holds base templates and outputs. Cloud Functions process the templating logic.
  * **Branch 2 (Data Flow):** Request with JSON spec -> Cloud Function pulls template from Storage -> Executes Copier in memory -> Zips output -> Saves back to Storage -> Returns Signed URL.
  * **Trade-offs:** Completely serverless and highly available. Requires careful memory management in the function to avoid OOM errors when zipping large templates.
* **Path B: Non-Google Free Tier (Contrast):** Use the native "Generate from Template" feature in a **GitHub Template Repository**, and use a free-tier **GitHub Action** to run post-generation setup scripts.
  * **Trade-offs:** Familiar developer workflow, but harder to integrate programmatically via API compared to a dedicated Cloud Function.

## 5: OS AutoDaemon (OSA)
* **Original Function:** File System Monitoring
* **Path A: Google-Only Free Tier (Preferred):** Replace local Watchdog with a **Cloud Function** or **Apps Script** triggered by file creation/upload in a designated **Google Drive** folder or **Cloud Storage** bucket.
  * **Tree of Thought:** How do we trigger workflows based on file events without local OS access?
  * **Branch 1 (Components):** Google Drive API Webhooks or Cloud Storage triggers natively integrated with Cloud Functions.
  * **Branch 2 (Data Flow):** User drops file in Drive -> Webhook fires -> Cloud Function parses file (e.g., CSV) -> Triggers downstream process.
  * **Trade-offs:** Shifts the paradigm from "local automation" to "cloud workspace automation". Excellent for collaborative workflows but useless for local-only legacy desktop apps.
* **Path B: Non-Google Free Tier (Contrast):** Use a free-tier automation service (**Zapier/IFTTT**) to watch a **Dropbox** or **OneDrive** folder and trigger an external webhook.
  * **Trade-offs:** Easy setup, but severe limits on task executions per month on free plans.

## 6: CLI Builder (CLB)
* **Original Function:** Unified Control Plane
* **Path A: Google-Only Free Tier (Preferred):** Replace the Python CLI with a web-based, command-line-style interface using an **Apps Script Web App** or a **Google Chatbot** that routes commands to different Cloud Functions endpoints.
  * **Tree of Thought:** How to provide a centralized interface without requiring terminal access?
  * **Branch 1 (Components):** Google Chat API integrated with an Apps Script backend to act as a conversational CLI.
  * **Branch 2 (Data Flow):** User types `/scaffold` in Chat -> Message routed to Apps Script -> Script authenticates and calls System 4 API.
  * **Trade-offs:** Highly accessible from any device (mobile included). Lacks the raw speed and scriptability of a true local bash CLI.
* **Path B: Non-Google Free Tier (Contrast):** A simple web-based CLI (Node.js) hosted on a free platform like **Railway**, communicating via REST API.
  * **Trade-offs:** Feels more like a traditional CLI, but requires managing external hosting and complex authentication flows.

## 7: SaaSMaker (SAS)
* **Original Function:** SaaS Boilerplate
* **Path A: Google-Only Free Tier (Preferred):** Use **Firebase Hosting** for the frontend, **Firestore** for the database, **Firebase Auth** for user management, and **Cloud Functions** (free tier) for all serverless API logic.
  * **Tree of Thought:** What is the most cohesive "all-in-one" stack available on a free tier?
  * **Branch 1 (Components):** The Firebase suite provides everything needed for a modern SaaS out-of-the-box.
  * **Branch 2 (Data Flow):** React SPA (Hosting) -> Authenticates user (Auth) -> Reads/Writes directly to database (Firestore) via client SDKs with Security Rules, bypassing custom APIs where possible.
  * **Trade-offs:** Incredible velocity and deep integration. However, Firestore's NoSQL model requires careful data structuring compared to a relational database like PostgreSQL.
* **Path B: Non-Google Free Tier (Contrast):** **Vercel/Netlify** for hosting and serverless functions, paired with **Supabase** (PostgreSQL) for database and authentication (all on free-tier plans).
  * **Trade-offs:** Offers standard SQL, but requires stitching together multiple separate free-tier vendors.

## 8: Data Pipeline Suite (DPS)
* **Original Function:** Local Data Analytics/BI
* **Path A: Google-Only Free Tier (Preferred):** Load all raw data into **BigQuery** (staying within the free query/storage limits). Use **Looker Studio** for free, web-based BI/Visualization.
  * **Tree of Thought:** How to process large datasets without local DuckDB or expensive clusters?
  * **Branch 1 (Components):** BigQuery (10 GB storage, 1 TB queries free/month) paired with Looker Studio (completely free).
  * **Branch 2 (Data Flow):** Data ingested via Cloud Function -> Stored in BigQuery -> Looker Studio queries BigQuery directly for live dashboards.
  * **Trade-offs:** Enterprise-grade analytics at zero cost. However, developers must write BigQuery SQL instead of dbt/DuckDB logic, and Looker Studio is less customizable than Streamlit.
* **Path B: Non-Google Free Tier (Contrast):** **Streamlit Cloud** (free tier) for the visualization layer connected to an **Airtable** or a simple hosted PostgreSQL database free tier.
  * **Trade-offs:** High customizability via Python, but severely limited by free-tier database sizes (often <500MB).

## 9: Workflow2Code (W2C)
* **Original Function:** UI Log Mining/Code Gen
* **Path A: Google-Only Free Tier (Preferred):** Push UI logs from System 1 into **BigQuery**. Use **BigQuery ML** (or complex SQL) for sequence analysis and a **Cloud Function** to generate the Playwright code, storing it in Cloud Storage.
  * **Tree of Thought:** How to perform pattern mining without heavy local processing?
  * **Branch 1 (Components):** BigQuery's native ability to process arrays and sequences, combined with BigQuery ML if advanced clustering is needed.
  * **Branch 2 (Data Flow):** UI Events -> BigQuery tables -> Scheduled query groups sessions -> Cloud Function applies translation logic -> Generates script.
  * **Trade-offs:** Leverages scalable cloud compute for heavy lifting. BigQuery SQL for sequence mining can be complex to write compared to Python libraries like PrefixSpan.
* **Path B: Non-Google Free Tier (Contrast):** Use a free **Colab Notebook** environment to run the PrefixSpan algorithm, with logs stored in a connected free-tier cloud storage.
  * **Trade-offs:** Gives access to exact Python libraries desired, but Colab requires manual execution and is not easily automated via API.

## 10: CrossDevice Bridge (CDB)
* **Original Function:** E2EE Clipboard Sync
* **Path A: Google-Only Free Tier (Preferred):** Use a dedicated **Firestore** document for synchronization. A **Cloud Function** is used to handle secure key exchange/encryption logic, with clients subscribing to the document updates.
  * **Tree of Thought:** How to sync state across devices in real-time without managing WebSockets?
  * **Branch 1 (Components):** Firestore's native `onSnapshot` real-time listeners provide instant state sync out-of-the-box.
  * **Branch 2 (Data Flow):** Device A encrypts clipboard -> Writes to Firestore `/sync/clipboard` -> Device B listener triggers instantly -> Decrypts and copies to local clipboard.
  * **Trade-offs:** Extremely reliable real-time sync with zero infrastructure management. Relies on Google's network rather than pure P2P LAN communication.
* **Path B: Non-Google Free Tier (Contrast):** Simple, open-source, self-hosted P2P sync tools (**Syncthing / Magic Wormhole**) run on a minimal **Oracle Cloud Free Tier VM** (limited resources).
  * **Trade-offs:** True open-source P2P, but managing a micro-VM adds significant maintenance overhead.

## 11: Browser→OS Linker (BOL)
* **Original Function:** Native Messaging/Security
* **Path A: Google-Only Free Tier (Preferred):** Replace Native Messaging with a Chrome Extension that sends encrypted, securely authenticated requests directly to a **Cloud Function endpoint**. The Cloud Function executes the OS-level task (via an agent on the OS polling the function).
  * **Tree of Thought:** How to link browser actions to OS actions if we cannot use Native Messaging directly?
  * **Branch 1 (Components):** Cloud Functions act as an intermediary secure broker.
  * **Branch 2 (Data Flow):** Extension action -> API Call to Cloud Function -> Function updates a "pending commands" Firestore doc -> Local OS agent (System 5) polling Firestore picks up the command and executes.
  * **Trade-offs:** Circumvents strict Native Messaging setup, but introduces latency (API hop + polling) compared to direct named pipes.
* **Path B: Non-Google Free Tier (Contrast):** A simple WSS server on a free-tier VM (e.g., Oracle Cloud) that the Chrome Extension connects to, bypassing native messaging and using standard web protocols.
  * **Trade-offs:** Lower latency than polling, but requires exposing a WebSocket server and managing SSL certificates manually.

## 12: ActionToTool (ATT)
* **Original Function:** LLM Action Validation
* **Path A: Google-Only Free Tier (Preferred):** Use a **Cloud Function** to wrap the **Gemini API** call, leveraging its native function calling/JSON mode capabilities to force output adherence to a structured schema.
  * **Tree of Thought:** How to ensure reliable structured output without the specific `instructor` library?
  * **Branch 1 (Components):** Native Gemini API `responseSchema` parameters.
  * **Branch 2 (Data Flow):** Prompt + JSON Schema -> Gemini API -> Guaranteed JSON output -> Forwarded to Idea2App Core.
  * **Trade-offs:** Simplifies the stack by removing dependency on external Pydantic wrappers, utilizing Google's built-in structural constraints.
* **Path B: Non-Google Free Tier (Contrast):** A small **AWS Lambda** (free tier) that uses the free credits of an alternative LLM service (e.g., OpenAI API) with an external **Pydantic** library for schema validation.
  * **Trade-offs:** Allows multi-model routing, but adds complexity and potential cost if free credits expire.
