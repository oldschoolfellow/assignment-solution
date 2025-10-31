# Use a lightweight Node.js base image
# Use a modern Node.js base image to support the latest NestJS and Apollo
FROM node:24.1.0-alpine AS builder

# Create app directory
WORKDIR /usr/src/app

# Copy package.json and install dependencies
COPY package.json .
COPY tsconfig.json .
RUN npm install

# Copy source code
COPY src ./src

# Build the TypeScript source
RUN npm run build

# Use a smaller runtime image for the final artifact
FROM node:24.1.0-alpine AS runtime
WORKDIR /usr/src/app

# Copy node modules and compiled dist files from the builder stage
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY package.json .

# Default command to run the compiled NestJS application
CMD ["node", "dist/main.js"]