# Multi-stage build for minimal image size and attack surface

# Stage 1: Build Frontend Assets
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install dependencies clean & fast
RUN npm ci --no-audit --prefer-offline || npm install --no-audit

# Copy source code and config
COPY . .

# Build production bundle
RUN npm run build

# Stage 2: Lite & Secure Web Server (Nginx Alpine ~22MB)
FROM nginx:1.27-alpine

# Set non-root permissions and hardening
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chmod -R 755 /usr/share/nginx/html && \
    touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid /var/cache/nginx

# Copy hardened nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled assets from builder
COPY --from=builder --chown=nginx:nginx /app/dist /usr/share/nginx/html

# Run as non-root user for security
USER nginx

# Expose HTTP port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
