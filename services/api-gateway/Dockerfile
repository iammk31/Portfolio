FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/api-gateway
COPY api-gateway/package*.json ./
RUN npm install --omit=dev
COPY api-gateway/ ./

EXPOSE 4000
CMD ["node", "src/index.js"]
