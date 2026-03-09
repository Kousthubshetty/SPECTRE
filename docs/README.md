# Spectre — Local Video Browser

A Netflix-style local video browser. Discovers videos from disk folders, streams them with seek support, shows hover previews, and includes an admin portal for metadata editing.

---

## Quick Start

```bash
npm install
```

Edit `config/master-config.json` — set your video folder paths:

```json
{
  "videoFolders": ["/path/to/your/videos"],
  "metadataPath": "config/video-metadata.json",
  "admin": {
    "username": "admin",
    "password": "admin123"
  }
}
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Pages

| URL | Description |
|-----|-------------|
| `/` | Home — Netflix-style video grid |
| `/watch/[videoId]` | Full video player (Vidstack) |
| `/admin` | Admin login |
| `/admin/dashboard` | Metadata editor |

---

## See Also

- [Project Structure](./structure.md)
- [Configuration](./configuration.md)
- [Architecture & Design](./architecture.md)
- [Docker Deployment](./docker.md)
- [API Reference](./api.md)
