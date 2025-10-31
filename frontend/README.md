# Frontend

React app configured to run on port 3001 by default.

## Run with Docker

1. Build the image:
   ```bash
   docker build -t frontend .
   ```
2. Start the container (mounting the current directory for live reload is optional):
   ```bash
   docker run --rm -it -p 3001:3001 -v "$PWD":/app frontend
   ```
   The app becomes available at http://localhost:3001.
