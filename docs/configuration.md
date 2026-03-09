# Configuration

All configuration lives in two JSON files in the `config/` directory.

---

## `config/master-config.json`

```json
{
  "videoFolders": [
    "/path/to/your/videos",
    "/path/to/more/videos"
  ],
  "metadataPath": "config/video-metadata.json",
  "admin": {
    "username": "admin",
    "password": "admin123"
  }
}
```

### Fields

| Field | Type | Description |
|-------|------|-------------|
| `videoFolders` | `string[]` | Absolute paths to scan for video files. Subdirectories are scanned recursively. |
| `metadataPath` | `string` | Path to the metadata file. Relative paths resolve from the project root. Use an absolute path in Docker so it can live on a mounted volume. |
| `admin.username` | `string` | Admin portal username |
| `admin.password` | `string` | Admin portal password |

### Supported video formats
`.mp4`, `.mkv`, `.webm`

> **Note:** Changes to `master-config.json` require a server restart because the config is cached at module load time.

---

## `config/video-metadata.json`

Keyed by **filename** (not full path). Managed by the admin portal — you can also edit it manually.

```json
{
  "movie.mp4": {
    "title": "My Movie",
    "description": "A great film.",
    "tags": ["action", "2024"],
    "thumbnail": "/thumbnails/movie.jpg"
  },
  "episode1.mp4": {
    "title": "Episode 1",
    "description": "",
    "tags": ["anime"],
    "thumbnail": ""
  }
}
```

### Fields

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | Display title. Falls back to filename if missing. |
| `description` | `string` | Shown on the watch page below the player. |
| `tags` | `string[]` | Shown as pills on the card and watch page. |
| `thumbnail` | `string` | Path under `public/` to a static image, e.g. `/thumbnails/cover.jpg`. Falls back to a placeholder if missing. |

---

## Thumbnails

Drop image files into `public/thumbnails/` and reference them as `/thumbnails/filename.jpg` in the metadata `thumbnail` field.

Supported formats: `.jpg`, `.jpeg`, `.png`, `.webp`

---

## Local Dev vs Docker Path Differences

| Context | `videoFolders` example | `metadataPath` |
|---------|----------------------|----------------|
| Local dev | `["/Users/you/Movies"]` | `"config/video-metadata.json"` (relative) |
| Docker | `["/media/videos"]` | `"/app/config/video-metadata.json"` (absolute) or same relative |

In Docker, the host path is mapped to the container path via `docker-compose.yml` volume mounts. The `videoFolders` values must match the **container-side** mount targets.
