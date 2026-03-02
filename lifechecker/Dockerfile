# Use an official Node.js LTS image
FROM node:20-alpine

# Create app directory
WORKDIR .

# Copy dependency definitions first (better caching)
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy the rest of the source code
COPY . .

# If your module runs a server, expose a port (optional)
EXPOSE 3000

# Run the module / app
CMD ["node", "index.js"]