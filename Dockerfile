# Use Node.js 18 alpine image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy app source
COPY . .

# Install Prisma Client
RUN npx prisma generate

# Create database directory
RUN mkdir -p db

# Expose port
EXPOSE 3000

# Start the application
CMD ["npm", "start"]