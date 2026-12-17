FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY migrations ./migrations
COPY migrate.js seed.js ./

CMD ["sh", "-c", "node migrate.js && node seed.js"]
