# Bun host runner for conformance and package tests.
# Outside the Node sealed worker: Bun is a first-class host with its own evidence path.
FROM oven/bun:1.4.5-debian

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /work
