FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/learning-activity-service
COPY learning-activity-service/package*.json ./
RUN npm install --omit=dev
COPY learning-activity-service/ ./

EXPOSE 4007
CMD ["node", "src/index.js"]
