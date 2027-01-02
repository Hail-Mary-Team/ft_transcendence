import json
import os
from pathlib import Path
import sys
import subprocess

"""
Global variables for building the build and docker compose file.
"""

CONFIG_FILE = Path("config.json")
ENV_FILE = Path(".env")
BUILD_DIR = Path("build")
ENVS_DIR = BUILD_DIR / "envs"
SECRETS_DIR = BUILD_DIR / "secrets"

"""Add two function for a clean output message"""

def put_error(msg: str)-> None:
    print(f"[ EROOR ] : {msg}", file=sys.stderr)

def put_sucess(msg: str)-> None:
    print(f"[ SUCESS ] : {msg}", file=sys.stdout)

def load_config()-> dict:
    if (not CONFIG_FILE.exists()):
        raise SystemExit(
            "Error : config.json file is missing\n"
            "Fix : cp infra/config.example.json config.json"
            )

    with open(CONFIG_FILE, "r", encoding="utf-8") as file_obj:
        return (json.load(file_obj))

def read_env_file(path: Path) -> dict:
    if not path.is_file():
        return {}

    values = {}
    lines = path.read_text(encoding="utf-8").splitlines()
    for number, line in enumerate(lines, start=1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        key, separator, value = line.partition("=")
        if not separator:
            raise SystemExit(f"Error: {path} line {number} has no '='.")
        values[key.strip()] = value.strip()

    return values

def load_secrets(names, env_values: dict) -> dict:
    secrets = {}
    missing = []
    for name in names:
        key = name.upper()
        value = os.environ.get(key) or env_values.get(key)
        if value:
            secrets[name] = value
        else:
            missing.append(key)

    if missing:
        raise SystemExit(
            f"Error : missing required values: {', '.join(missing)}\n"
            f"Fix : set them in {ENV_FILE} (see .env.example)"
        )
    return secrets

def create_secret_files(secrets: dict)-> None:

    SECRETS_DIR.mkdir(parents=True, exist_ok=True)

    for name, value in secrets.items():
        path = SECRETS_DIR / f"{name}.txt"
        path.write_text(str(value), encoding="utf-8")
        os.chmod(path, 0o600)

def create_env_file(service_name: str, env_vars: dict)-> None:

    ENVS_DIR.mkdir(parents=True, exist_ok=True)

    path = ENVS_DIR / f"{service_name}.env"
    buffer = []
    for key, value in env_vars.items():
        buffer.append(f"{key}={value}")

    path.write_text("\n".join(buffer) + "\n", encoding="utf-8")

def build_service_block(name: str, service: dict, valid_secrets: dict, valid_networks: list)-> list:
    buffer = [f"  {name}:"]

    for field in ["image", "build", "container_name", "restart"]:
        if field in service:
            buffer.append(f"    {field}: {service[field]}")

    if "ports" in service:
        buffer.append("    ports:")
        for port in service["ports"]:
            buffer.append(f'      - "{port}"')

    if "volumes" in service:
        buffer.append("    volumes:")
        for volume in service["volumes"]:
            buffer.append(f"      - {volume}")

    if "env" in service and service["env"]:
        create_env_file(name, service["env"])
        buffer.append(f"    env_file:")
        buffer.append(f"      - ./envs/{name}.env")

    if "secrets" in service:
        buffer.append("    secrets:")
        for secret_name in service["secrets"]:
            if secret_name not in valid_secrets:
                raise SystemExit(
                    f"Error: service '{name}' uses unknown secret '{secret_name}'."
                )
            buffer.append(f"      - {secret_name}")

    if "depends_on" in service:
        buffer.append("    depends_on:")
        for dependency in service["depends_on"]:
            buffer.append(f"      - {dependency}")

    if "networks" in service:
        buffer.append("    networks:")
        for net_name in service["networks"]:
            if net_name not in valid_networks:
                raise SystemExit(
                    f"Error: service '{name}' uses unknown network '{net_name}'"
                )
            buffer.append(f"      - {net_name}")

    return buffer

def build_docker_compose_file(config: dict)-> None:
    buffer = []

    secrets = config.get("secrets", {})
    networks = config.get("networks", [])
    volumes = config.get("volumes", [])
    services = config.get("services", {})

    if "project_name" in config:
        buffer.append(f"name: {config['project_name']}")
        buffer.append("")
        put_sucess(f"found & add the project_name: [{config['project_name']}] from the config.json")

    buffer.append("services:")
    for service_name, service_data in services.items():
        block  = build_service_block(service_name, service_data, secrets, networks)
        buffer.extend(block)
        put_sucess(f"found & add a new service block, service name : {service_name}")

    if networks:
        buffer.append("")
        buffer.append("networks:")
        put_sucess("detect a network configuration in the config.json")
        for net_name in networks:
            buffer.append(f"  {net_name}:")
            buffer.append("    driver: bridge")
            put_sucess(f"add a new network to the docker compose network, network name = {net_name}")


    if volumes:
        buffer.append("")
        buffer.append("volumes:")
        put_sucess("detect some volume sections in the config.json")
        for vol_name in volumes:
            buffer.append(f"  {vol_name}:")
            put_sucess(f"detect & add a new volume to the docker compose, volume name = {vol_name}")

    if secrets:
        buffer.append("")
        buffer.append("secrets:")
        put_sucess("detect some secrets in the config.json")
        for secret_name in secrets:
            buffer.append(f"  {secret_name}:")
            buffer.append(f"    file: ./secrets/{secret_name}.txt")
            put_sucess(f"detect & add new secret to the docker-compose.yml file, secret name = {secret_name}")

    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    compose_path = BUILD_DIR / "docker-compose.yml"
    compose_path.write_text("\n".join(buffer) + "\n", encoding="utf-8")
    put_sucess("DONE BUILDING EVERYTHING 🔥.")
    put_sucess("Wait to run the health check on the generated docker-compose.yml file ...")

def health_check()-> None:
    """docker-compose.yml file path"""
    dp_path = BUILD_DIR / "docker-compose.yml"
    
    exc_command = [
        "docker",
        "compose",
        "-f",
        f"{dp_path}",
        "config",
        "-q"
    ]

    res = subprocess.run(exc_command, capture_output=True, text=True)
    if (res.returncode != 0):
        put_error("the generated docker compose file have some internal issues try to see what's wrong with the file and the script to see if everything matchs the needs.")
        put_error("for more details error check the captured result : ")
        if (res.stderr):
            put_error(res.stderr)
        sys.exit(res.returncode)
    else:
        put_sucess(f"Great health check is done the following compose file : {dp_path}, is healthy.")

def main():
    config = load_config()

    secrets = load_secrets(config.get("secrets", {}), read_env_file(ENV_FILE))

    create_secret_files(secrets)

    build_docker_compose_file(config)
    
    health_check()

if (__name__ == "__main__"):
    main()

