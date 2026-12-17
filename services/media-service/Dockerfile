FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/media-service
COPY media-service/package*.json ./
RUN npm install --omit=dev
COPY media-service/ ./

RUN mkdir -p /app/uploads

EXPOSE 4005
CMD ["node", "src/index.js"]
