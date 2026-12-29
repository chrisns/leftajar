# Both servers in one image. Build from the leftajar directory, because it needs the contract and the pages too:
#   docker build -f server/Dockerfile -t leftajar-server:0.1.0 .
# The signing key and the releases are never in it.

FROM node:22-bookworm-slim@sha256:c88745c2d38bc82ba20d2bdfdb18423b1d2b8968dbcfc6dbae140044ed14b31e AS build
WORKDIR /build
COPY . .
RUN PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund \
 && npm run build -w @leftajar/server \
 && node parent/scripts/build.ts

FROM node:22-bookworm-slim@sha256:c88745c2d38bc82ba20d2bdfdb18423b1d2b8968dbcfc6dbae140044ed14b31e
# Reads the words in the pictures, here at home. Without it everything else still works, and the page says they are not read.
RUN apt-get update \
 && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-eng \
 && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production LEFTAJAR_PARENT_DIR=/app/pages
WORKDIR /app
COPY --from=build /build/server/dist/ ./
COPY --from=build /build/parent/dist/ ./pages/
USER 1000
EXPOSE 8080 8081
# No default on purpose: say which server this is, "node family.mjs" or "node updates.mjs".
CMD ["node", "-e", "console.error('Say which: node family.mjs or node updates.mjs'); process.exit(2)"]
