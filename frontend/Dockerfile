# ---------- build ----------
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- run ----------
FROM nginx:alpine AS runner

# наш конфіг замість дефолтного
COPY nginx.conf /etc/nginx/conf.d/default.conf
# зібрана статика з Vite
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
