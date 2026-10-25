# Built by `pnpm egress:image`. The runner starts it on an internal Docker network as the only route out of run containers.
ARG NODE_IMAGE=node:24-alpine
FROM ${NODE_IMAGE}
# openssl lets the gateway mint certificates to inspect HTTPS for runs whose environment allows it (D67, D69).
RUN command -v openssl >/dev/null || apk add --no-cache openssl 2>/dev/null || (apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*)
COPY dist/gateway.js /app/gateway.js
EXPOSE 3128 3129
CMD ["node", "/app/gateway.js"]
