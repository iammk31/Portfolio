FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/auth-service
COPY auth-service/package*.json ./
RUN npm install --omit=dev
COPY auth-service/ ./

EXPOSE 4001
CMD ["node", "src/index.js"]
