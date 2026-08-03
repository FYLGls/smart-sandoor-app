# ====== 前端构建阶段 ======
FROM node:24-alpine AS frontend-build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ====== 后端构建阶段 ======
FROM node:24-alpine AS backend-build
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
RUN npm run build

# ====== 生产运行阶段 ======
FROM node:24-alpine
WORKDIR /app

# Nginx for frontend
RUN apk add --no-cache nginx

# Copy frontend build
COPY --from=frontend-build /app/dist /usr/share/nginx/html

# Copy backend
COPY --from=backend-build /app/backend/dist ./backend/dist
COPY --from=backend-build /app/backend/node_modules ./backend/node_modules
COPY --from=backend-build /app/backend/package.json ./backend/

# Nginx config
COPY nginx.conf /etc/nginx/http.d/default.conf

# Start script
COPY start.sh /app/start.sh
RUN chmod +x /app/start.sh

EXPOSE 80 3000
CMD ["/app/start.sh"]
