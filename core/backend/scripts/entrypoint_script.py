import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import quote

SECRETS_DIR = Path("/run/secrets")
PRISMA_BIN = "/app/node_modules/.bin/prisma"
WAIT_TIMEOUT = 60

def put_error(msg: str) -> None:
    print(f"[ ERROR ]: {msg}", file=sys.stderr)

def put_success(msg: str) -> None:
    print(f"[ SUCCESS ]: {msg}", file=sys.stdout)

def load_secrets() -> None:
    if not SECRETS_DIR.is_dir():
        put_error("secrets dir is not found in the file system ...")
        return
    for entry in SECRETS_DIR.iterdir():
        with open(entry, "r", encoding="utf-8") as file_object:
            os.environ[entry.name.upper()] = file_object.read().strip()

def build_database_url() -> bool:
    user = os.environ.get("POSTGRES_USER")
    password = os.environ.get("POSTGRES_PASSWORD")
    db_name = os.environ.get("POSTGRES_DB")
    host = os.environ.get("POSTGRES_HOST", "postgres")
    port = os.environ.get("POSTGRES_PORT", "5432")
    if not (user and password and db_name):
        put_error("POSTGRES_USER, POSTGRES_PASSWORD and POSTGRES_DB must be set")
        return False
    os.environ["DATABASE_URL"] = (
        f"postgresql://{quote(user, safe='')}:{quote(password, safe='')}"
        f"@{host}:{port}/{quote(db_name, safe='')}"
    )
    return True

def wait_for_database() -> bool:
    host = os.environ.get("POSTGRES_HOST", "postgres")
    port = int(os.environ.get("POSTGRES_PORT", "5432"))
    deadline = time.monotonic() + WAIT_TIMEOUT
    while time.monotonic() < deadline:
        try:
            with socket.create_connection((host, port), timeout=2):
                put_success(f"database reachable at {host}:{port}")
                return True
        except OSError:
            time.sleep(1)
    put_error(f"database not reachable at {host}:{port} after {WAIT_TIMEOUT}s")
    return False

def run_migrations() -> bool:
    result = subprocess.run([PRISMA_BIN, "migrate", "deploy"])
    if result.returncode != 0:
        put_error("prisma migrate deploy failed")
        return False
    put_success("migrations applied")
    return True

if __name__ == "__main__":
    load_secrets()
    if not build_database_url():
        sys.exit(1)
    if not wait_for_database():
        sys.exit(1)
    if not run_migrations():
        sys.exit(1)
    os.execvp(sys.argv[1], sys.argv[1:])
