FROM node:20-alpine

WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install dependencies
RUN npm ci --omit=dev

# Copy ALL source files
COPY . .

# 👇 CHANGE THIS to your real entry file
CMD ["node", "index.js"]