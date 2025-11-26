# Dockerfile
FROM node:20-alpine

WORKDIR /usr/src/app

# Copy package files and install deps
COPY package*.json ./
RUN npm install --production

# Copy app source
COPY . .

EXPOSE 3000

CMD ["npm", "start"]
