# Running Spectre

---

## Local Development

### Requirements
- Node.js 20+ (22 recommended)
- npm

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Point to your videos — edit this file:
#    config/master-config.json
#    Set "videoFolders" to absolute paths on your machine

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

Hot reload is active — changes to pages, components, and API routes reload instantly. Changes to `config/master-config.json` require a server restart (config is cached at module load).

---

## Production Build (local)

```bash
npm run build
npm start
```

---

## Docker

```bash
# First time (or after code changes)
docker compose up --build

# Subsequent starts
docker compose up -d

# Stop
docker compose down

# Logs
docker compose logs -f spectre
```

See [docker.md](./docker.md) for full Docker setup instructions including volume mounts.

---

## Admin Portal

1. Go to [http://localhost:3000/admin](http://localhost:3000/admin)
2. Login with credentials from `config/master-config.json` (default: `admin` / `admin123`)
3. Edit titles, descriptions, tags, and thumbnail paths for each video
4. Click **Save All** — changes write to `config/video-metadata.json` immediately

---

## Changing Video Folders

Edit `config/master-config.json`:

```json
{
  "videoFolders": [
    "/Users/you/Movies",
    "/Users/you/Downloads/Series"
  ]
}
```

Then restart the dev server (or rebuild Docker). Multiple folders are all scanned recursively.

---

## Adding Thumbnails

1. Drop image files into `public/thumbnails/`
   e.g. `public/thumbnails/mymovie.jpg`

2. In the admin dashboard, set the thumbnail field to `/thumbnails/mymovie.jpg`

3. Click Save All

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Home page shows "No videos found" | `videoFolders` paths don't exist or are empty | Update `master-config.json` with correct paths |
| Video won't seek / seek jumps back | No Range support | Should work by default; check if a reverse proxy is buffering responses |
| Admin login fails | Wrong credentials | Check `admin.username` / `admin.password` in `master-config.json` |
| MKV files don't seek | Browser limitation with Matroska container | Convert to `.mp4` or `.webm` for best seek support |
| Config changes not reflected | Config is module-cached | Restart the dev server (`Ctrl+C` then `npm run dev`) |
| Docker: videos not found | Volume mount path mismatch | Ensure left side of mount is your host path, right side matches `videoFolders` in config |
