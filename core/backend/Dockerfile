FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache python3
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY scripts/entrypoint_script.py ./
USER node
EXPOSE  4000
ENTRYPOINT ["python3", "app/entrypoint_script.py"]
CMD ["node", "dist/index.js"]

