# Both servers in one image. Build from the leftajar directory, because it needs the contract and the pages too:
#   docker build -f server/Dockerfile -t leftajar-server:0.1.0 .
# The signing key and the releases are never in it.

# Both lines name the same exact image, so a build cannot pick up a changed one by itself. This is Docker Hub's of 19 December 2026.
# Once a month, by hand: docker buildx imagetools inspect node:22-bookworm-slim, and put its digest in both.
FROM node:26-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214 AS build
WORKDIR /build
COPY . .
RUN PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund \
 && npm run build -w @leftajar/server \
 && node parent/scripts/build.ts

FROM node:26-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214
ENV NODE_ENV=production LEFTAJAR_PARENT_DIR=/app/pages
WORKDIR /app
COPY --from=build /build/server/dist/ ./
COPY --from=build /build/parent/dist/ ./pages/
USER 1000
EXPOSE 8080 8081
# No default on purpose: say which server this is, "node family.mjs" or "node updates.mjs".
CMD ["node", "-e", "console.error('Say which: node family.mjs or node updates.mjs'); process.exit(2)"]
