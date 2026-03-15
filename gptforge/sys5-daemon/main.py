import time
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
import os

class DropzoneHandler(FileSystemEventHandler):
    def on_created(self, event):
        if event.is_directory:
            return

        filepath = event.src_path
        filename, ext = os.path.splitext(filepath)

        if ext.lower() == '.csv':
            print("CSV detected")
        elif ext.lower() == '.json':
            print("JSON detected")

if __name__ == "__main__":
    path = "dropzone"
    if not os.path.exists(path):
        os.makedirs(path)

    event_handler = DropzoneHandler()
    observer = Observer()
    observer.schedule(event_handler, path, recursive=False)

    print(f"Starting sys5-daemon... watching {path}/ directory.")
    observer.start()
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
        print("\nStopping sys5-daemon.")
    observer.join()
