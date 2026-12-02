# Build context is the project root (see docker-compose.yml) so the Python engine can be copied in.
FROM node:20-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 python3-venv \
 && rm -rf /var/lib/apt/lists/*

# Python engine in its own virtualenv
COPY image-processing/requirements.txt /app/image-processing/requirements.txt
RUN python3 -m venv /opt/venv \
 && /opt/venv/bin/pip install --no-cache-dir -r /app/image-processing/requirements.txt

# Backend dependencies, then source
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend/ ./
COPY image-processing/ /app/image-processing/

ENV PYTHON_BIN=/opt/venv/bin/python \
    PORT=5000 \
    NODE_ENV=production

EXPOSE 5000
CMD ["node", "server.js"]
