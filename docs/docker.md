# Docker Deployment

---

## Prerequisites

- Docker + Docker Compose installed
- Video files accessible on the host machine

---

## Setup

### 1. Edit `config/master-config.json`

Use **container-side paths** for `videoFolders` (the right side of the volume mounts):

```json
{
  "videoFolders": [
    "/media/videos",
    "/media/anime"
  ],
  "metadataPath": "config/video-metadata.json",
  "admin": {
    "username": "admin",
    "password": "yourpassword"
  }
}
```

### 2. Edit `docker-compose.yml`

Map your host video directories to the container paths:

```yaml
services:
  spectre:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./config:/app/config
      - ./public/thumbnails:/app/public/thumbnails

      # Left = host path, Right = container path (must match videoFolders in config)
      - /Users/you/Movies:/media/videos:ro
      - /Users/you/Anime:/media/anime:ro
    restart: unless-stopped
```

### 3. Build and run

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000)

---

## Subsequent runs

```bash
# Start (no rebuild)
docker compose up -d

# Stop
docker compose down

# Rebuild after code changes
docker compose up --build -d

# View logs
docker compose logs -f spectre
```

---

## Volume Mount Reference

| Host | Container | Purpose |
|------|-----------|---------|
| `./config` | `/app/config` | Config + metadata (writable — admin edits persist) |
| `./public/thumbnails` | `/app/public/thumbnails` | Thumbnail images (writable) |
| `/your/videos` | `/media/videos` | Video files (read-only) |

> **Important:** The container-side paths (right column) must exactly match the values in `videoFolders` inside `master-config.json`.

---

## Dockerfile Stages

```
node:22-alpine (deps)     → npm ci
       ↓
node:22-alpine (builder)  → npm run build
       ↓
node:22-alpine (runner)   → standalone output only (~minimal image)
                            runs as non-root user (nextjs:1001)
```

The `output: 'standalone'` Next.js setting bundles only necessary dependencies, keeping the image small.

---

## Healthcheck

The compose file includes a healthcheck on `/api/videos`:

```yaml
healthcheck:
  test: ["CMD", "wget", "-qO-", "http://localhost:3000/api/videos"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 10s
```

---

## Exposing to LAN / Reverse Proxy (Optional)

To access from other devices on your network, either:

**Option A — Direct port binding:**
Change `"3000:3000"` to `"0.0.0.0:3000:3000"` in `docker-compose.yml` (default behavior on most systems).

**Option B — Nginx reverse proxy:**
```nginx
server {
    listen 80;
    server_name spectre.local;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;

        # Required for video streaming / Range requests
        proxy_set_header Range $http_range;
        proxy_set_header If-Range $http_if_range;
        proxy_buffering off;
    }
}
```

> `proxy_buffering off` is critical for video streaming — without it Nginx will try to buffer the entire video before sending it to the client, breaking Range requests and seeking.
