import os
import json
import sys

# Change this to your extension's ID
ALLOWED_ORIGINS = [
    "chrome-extension://<your-extension-id>/"
]

def install():
    manifest = {
        "name": "com.gptforge.sys11_linker",
        "description": "sys11-linker Native Messaging Host",
        "path": os.path.abspath(os.path.join(os.path.dirname(__file__), "main.py")),
        "type": "stdio",
        "allowed_origins": ALLOWED_ORIGINS
    }

    # Chrome manifest location
    if sys.platform == "win32":
        # Note: on Windows this usually involves writing to registry, simplifying for example
        print("Installation script currently focused on Linux/macOS.")
        sys.exit(1)
    elif sys.platform == "darwin":
        manifest_dir = os.path.expanduser("~/Library/Application Support/Google/Chrome/NativeMessagingHosts")
    else:
        manifest_dir = os.path.expanduser("~/.config/google-chrome/NativeMessagingHosts")

    if not os.path.exists(manifest_dir):
        os.makedirs(manifest_dir)

    manifest_path = os.path.join(manifest_dir, "com.gptforge.sys11_linker.json")

    with open(manifest_path, 'w') as f:
        json.dump(manifest, f, indent=4)

    # Make main.py executable
    os.chmod(manifest["path"], 0o755)

    print(f"Native messaging host manifest installed at: {manifest_path}")
    print("Please make sure to update the ALLOWED_ORIGINS in install.py with your Chrome Extension ID.")

if __name__ == "__main__":
    install()
