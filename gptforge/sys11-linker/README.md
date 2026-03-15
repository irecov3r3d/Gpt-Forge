# sys11-linker

sys11-linker is a Python Native Messaging host script designed to communicate with a Google Chrome extension. It listens for length-prefixed JSON messages from standard input (stdin) and echoes them back out to standard output (stdout).

## How to run

To use the Native Messaging host, you must first "install" it by creating a manifest file that Chrome can read to understand how to start the host process.

1. Navigate to the `sys11-linker` directory.
2. Edit `install.py` to specify your Chrome extension's ID in the `ALLOWED_ORIGINS` list.
3. Run the installation script:
   ```bash
   python install.py
   ```
4. This will create a manifest JSON file at `~/.config/google-chrome/NativeMessagingHosts/com.gptforge.sys11_linker.json` (on Linux) or `~/Library/Application Support/Google/Chrome/NativeMessagingHosts/com.gptforge.sys11_linker.json` (on macOS).

When your Chrome extension sends a message to `com.gptforge.sys11_linker`, this script will run and echo it back.
