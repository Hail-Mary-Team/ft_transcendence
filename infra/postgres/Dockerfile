FROM postgres:16-alpine

RUN apk add --no-cache python3
COPY scripts/entrypoint_script.py /usr/local/bin/entrypoint_script.py

HEALTHCHECK --interval=10s --timeout=5s --retries=5 \
  CMD pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" || exit 1

ENTRYPOINT ["python3", "/usr/local/bin/entrypoint_script.py"]

CMD ["postgres"]

