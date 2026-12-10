import os
import sys
from pathlib import Path

def put_error(msg: str) -> None:
    print(f"[ ERROR ]: {msg}", file=sys.stderr, flush=True)

def put_sucess(msg: str) -> None:
    print(f"[ SUCESS ]: {msg}", file=sys.stdout, flush=True)


def check_conf() -> bool:
    env_req = ["POSTGRES_USER", "POSTGRES_DB"]

    for er in env_req:
        if not os.environ.get(er):
            put_error(f"missing env variable {er}")
            return False
    
    pg_password_file = os.environ.get("POSTGRES_PASSWORD_FILE", "")
    if not pg_password_file or not Path(pg_password_file).is_file():
        put_error("POSTGRES_PASSWORD_FILE is not set or the file does not exist")
        return False
    elif not Path(pg_password_file).read_text(encoding="utf-8").strip():
        put_error("the postgres password file is empty")
        return (False)

    return (True)

if __name__ == "__main__":
    if not check_config():
        sys.exit(1)

    put_sucess("config looks good, starting the official postgres entrypoint")

    os.execvp("docker-entrypoint.sh", ["docker-entrypoint.sh", sys.argv[1:]])
