FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/profile-service
COPY profile-service/package*.json ./
RUN npm install --omit=dev
COPY profile-service/ ./

EXPOSE 4002
CMD ["node", "src/index.js"]
