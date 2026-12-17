FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/analytics-settings-service
COPY analytics-settings-service/package*.json ./
RUN npm install --omit=dev
COPY analytics-settings-service/ ./

EXPOSE 4008
CMD ["node", "src/index.js"]
