import os
import sys
from pathlib import Path

SECRETS_DIR = Path("/run/secrets")

def put_error(msg: str)-> None:
    print(f"[ ERROR ]: {msg}", file=sys.stderr)

def put_sucess(msg: str)-> None:
    print(f"[ SUCESS ]: {msg}", file=sys.stdout)

if __name__ == "__main__":
    if SECRETS_DIR.is_dir():
        for entry in SECRETS_DIR.iterdir():
            width open(entry, "r", encoding="utf-8") as file_object:
                os.environ[entry.name.upper()] = file_object.read().strip()
    else:
        put_error("secrets dir is not found in the file system ...")

    os.execvp(sys.argv[1], sys.argv[1:])
