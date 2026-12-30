# Not built or run yet. Build from the prototypes directory, because the server needs the contract beside it:
#   docker build -f server/Dockerfile -t leftajar-server .
# It will not start in production until passkey sign-in is finished. See README.md.

FROM node:26-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214 AS build
WORKDIR /build
COPY . .
RUN PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund \
 && npx esbuild server/src/main.ts --bundle --platform=node --target=node22 --format=esm --outfile=/build/out/server.mjs

FROM node:26-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214
ENV NODE_ENV=production \
    PROTOTYPE_MODE=production \
    PROTOTYPE_HOST=0.0.0.0 \
    PROTOTYPE_PORT=8080 \
    PROTOTYPE_DATA_DIR=/data \
    PROTOTYPE_HOUSEHOLD=/config/household.json
WORKDIR /app
COPY --from=build /build/out/server.mjs ./
RUN mkdir /data && chown node:node /data && chmod 700 /data
USER node
VOLUME /data
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:8080/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
# One process per data directory: held requests are woken inside it. PROTOTYPE_ORIGIN must be set when it runs.
CMD ["node", "server.mjs"]
