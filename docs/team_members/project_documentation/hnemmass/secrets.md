# Secrets (H05)

`config.json` lists which secrets exist, and `.env` holds their values.

- `read_env_file` reads `.env` into a dictionary.
- `load_secrets` takes each secret name in upper case (`jwt_secret` -> `JWT_SECRET`), checks the shell first, then `.env`, and stops if any are missing.
- The values are written to `build/secrets/*.txt`, which Compose mounts in `/run/secrets/`.