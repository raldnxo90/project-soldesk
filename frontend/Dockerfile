# ---------- 1단계: React 빌드 ----------
FROM node:24-slim AS build
WORKDIR /app

# 라이브러리 목록 먼저 → 코드만 바뀌면 설치 단계는 캐시 재사용
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- 2단계: nginx로 서빙 ----------
FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
