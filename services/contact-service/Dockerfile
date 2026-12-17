FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/contact-service
COPY contact-service/package*.json ./
RUN npm install --omit=dev
COPY contact-service/ ./

EXPOSE 4006
CMD ["node", "src/index.js"]
