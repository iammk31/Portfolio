FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/project-service
COPY project-service/package*.json ./
RUN npm install --omit=dev
COPY project-service/ ./

EXPOSE 4004
CMD ["node", "src/index.js"]
