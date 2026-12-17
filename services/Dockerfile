FROM node:22-alpine

ENV NODE_ENV=production

WORKDIR /app/shared
COPY shared/package*.json ./
RUN npm install --omit=dev
COPY shared/ ./

WORKDIR /app/auth-service
COPY auth-service/package*.json ./
RUN npm install --omit=dev
COPY auth-service/ ./

WORKDIR /app/profile-service
COPY profile-service/package*.json ./
RUN npm install --omit=dev
COPY profile-service/ ./

WORKDIR /app/skills-experience-service
COPY skills-experience-service/package*.json ./
RUN npm install --omit=dev
COPY skills-experience-service/ ./

WORKDIR /app/project-service
COPY project-service/package*.json ./
RUN npm install --omit=dev
COPY project-service/ ./

WORKDIR /app/media-service
COPY media-service/package*.json ./
RUN npm install --omit=dev
COPY media-service/ ./

WORKDIR /app/contact-service
COPY contact-service/package*.json ./
RUN npm install --omit=dev
COPY contact-service/ ./

WORKDIR /app/learning-activity-service
COPY learning-activity-service/package*.json ./
RUN npm install --omit=dev
COPY learning-activity-service/ ./

WORKDIR /app/analytics-settings-service
COPY analytics-settings-service/package*.json ./
RUN npm install --omit=dev
COPY analytics-settings-service/ ./

WORKDIR /app/api-gateway
COPY api-gateway/package*.json ./
RUN npm install --omit=dev
COPY api-gateway/ ./

WORKDIR /app
COPY package.json start-all.js ./

EXPOSE 4000
CMD ["node", "start-all.js"]
