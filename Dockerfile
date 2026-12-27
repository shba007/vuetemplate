FROM oven/bun:1-alpine AS builder

WORKDIR /app

COPY package.json bun.lock ./

ARG SITE_URL
ARG VITE_GA_MEASUREMENT_ID
ENV VUE_PUBLIC_SITE_URL=$SITE_URL
ENV VITE_GA_MEASUREMENT_ID=$VITE_GA_MEASUREMENT_ID

RUN bun install --frozen-lockfile

COPY . .

RUN bun run build

FROM nginx:alpine AS runner

ARG VERSION
ARG BUILD_TIME

# Custom Nginx configuration (must be configured to listen on port 8080)
COPY ./nginx.conf /etc/nginx/nginx.conf

# Copy built static assets from the builder stage
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

# Ensure Nginx runtime directories are writable by the non-root user
RUN chown -R nginx:nginx /var/cache/nginx /var/log/nginx

ENV NODE_ENV=production
ENV VUE_APP_VERSION=$VERSION
ENV VUE_APP_BUILD_TIME=$BUILD_TIME

USER nginx

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --retries=3 --start-period=10s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/health || exit 1

CMD ["nginx", "-g", "daemon off;"]