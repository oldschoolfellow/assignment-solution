FROM node:24.1.0-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Copy source
COPY . .

# Ensure CRA binds to all interfaces and uses configured port
ENV HOST=0.0.0.0 \
    PORT=3001 \
    CHOKIDAR_USEPOLLING=true

EXPOSE 3001

CMD ["npm", "start"]
