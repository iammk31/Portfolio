FROM node:22-alpine

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/skills-experience-service
COPY skills-experience-service/package*.json ./
RUN npm install --omit=dev
COPY skills-experience-service/ ./

EXPOSE 4003
CMD ["node", "src/index.js"]
