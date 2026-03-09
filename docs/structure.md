# Project Structure

```
spectre/
│
├── app/                                  # Next.js App Router
│   ├── layout.tsx                        # Root layout (dark theme)
│   ├── globals.css                       # TailwindCSS v4 + custom vars
│   ├── page.tsx                          # Home page — server component
│   │
│   ├── watch/
│   │   └── [videoId]/
│   │       └── page.tsx                  # Video player page
│   │
│   ├── admin/
│   │   ├── page.tsx                      # Admin login (client component)
│   │   └── dashboard/
│   │       └── page.tsx                  # Metadata editor (server component)
│   │
│   └── api/
│       ├── videos/
│       │   └── route.ts                  # GET  /api/videos
│       ├── metadata/
│       │   └── route.ts                  # GET  /api/metadata
│       ├── video/
│       │   └── [videoId]/
│       │       └── route.ts              # GET  /api/video/[videoId]  ← streaming
│       └── admin/
│           ├── login/
│           │   └── route.ts              # POST /api/admin/login
│           ├── logout/
│           │   └── route.ts              # POST /api/admin/logout
│           └── updateMetadata/
│               └── route.ts              # PUT  /api/admin/updateMetadata
│
├── components/
│   ├── VideoCard.tsx                     # Card with hover preview logic
│   ├── VideoGrid.tsx                     # Responsive grid layout
│   ├── VideoPlayer.tsx                   # Vidstack player wrapper
│   └── AdminMetadataForm.tsx             # Metadata editor form
│
├── lib/                                  # Server-only utilities (never imported by client)
│   ├── config.ts                         # getMasterConfig() — reads master-config.json
│   ├── videoScanner.ts                   # Folder scanner + videoId codec
│   └── metadata.ts                       # readMetadata() / writeMetadata()
│
├── config/
│   ├── master-config.json                # ← EDIT THIS: folder paths, admin creds
│   └── video-metadata.json               # Auto-managed metadata store
│
├── public/
│   └── thumbnails/                       # Drop thumbnail images here
│
├── middleware.ts                          # Admin session protection
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── package.json
├── Dockerfile
├── docker-compose.yml
└── docs/                                 # ← you are here
```

---

## Key Files Explained

### `config/master-config.json`
The single source of truth. Controls which folders are scanned and admin credentials. See [configuration.md](./configuration.md).

### `lib/videoScanner.ts`
- `scanVideoFolders(folders)` — recursively walks directories, finds `.mp4 / .mkv / .webm`
- `encodeVideoId(filePath)` — converts absolute path → `base64url` string used in URLs
- `decodeVideoId(videoId)` — reverses encoding back to file path
- `isPathSafe(filePath, allowedFolders)` — prevents path traversal attacks

### `app/api/video/[videoId]/route.ts`
Streams video files with **HTTP Range request support** — this is what enables seeking in the browser without downloading the full file.

### `components/VideoCard.tsx`
Implements the hover preview state machine. On hover: picks random timestamp, plays 2.5s, jumps to another timestamp, repeats for up to 30s, then stops. On mouse leave: cancels stream and resets.

### `middleware.ts`
Protects `/admin/dashboard` and `/api/admin/updateMetadata` via an httpOnly cookie check. Unauthenticated requests are redirected to `/admin`.
