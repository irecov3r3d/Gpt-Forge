# sys5-daemon

sys5-daemon is a Python file watcher script using the `watchdog` library. It monitors a directory named `dropzone/` for incoming files.

When a `.csv` file is created inside the directory, it prints "CSV detected" to the console.
When a `.json` file is created inside the directory, it prints "JSON detected" to the console.

## How to run

1. Ensure you have the `watchdog` library installed (`pip install watchdog`).
2. Run the daemon using Python from the `sys5-daemon` directory:
   ```bash
   python main.py
   ```
3. Drop a `.csv` or `.json` file into the `dropzone/` folder to see the output.
