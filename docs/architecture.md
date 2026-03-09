# Architecture & Design

---

## Overview

Spectre is a pure server-rendered Next.js 15 App Router application. File system access (video scanning, metadata read/write) happens exclusively on the server. Client components handle only interactive UI.

```
Browser
  │
  ├── GET /              → Server Component → lib/videoScanner + lib/metadata → VideoGrid (client)
  ├── GET /watch/[id]    → Server Component → lib/metadata → VideoPlayer (client, Vidstack)
  ├── GET /admin/dash    → Server Component (after middleware) → AdminMetadataForm (client)
  │
  ├── GET /api/videos    → Scan folders + merge metadata → JSON
  ├── GET /api/video/id  → Stream file with HTTP Range support
  ├── POST /api/admin/login    → Set httpOnly session cookie
  └── PUT /api/admin/updateMetadata → Write video-metadata.json
```

---

## Video ID System

Each video is identified by a `videoId` = `base64url(absoluteFilePath)`.

```
/Users/you/Movies/film.mp4
        ↓ encodeVideoId()
L1VzZXJzL3lvdS9Nb3ZpZXMvZmlsbS5tcDQ   (used in URLs)
        ↓ decodeVideoId()
/Users/you/Movies/film.mp4
```

**Why base64url instead of a hash?**
A hash (SHA256) is not reversible — you'd need a lookup table stored somewhere (requires a database or in-memory state that's lost on restart). base64url encodes the path directly and decodes cleanly without any storage.

**Security:** The streaming API validates that the decoded path starts with one of the configured `videoFolders` before serving the file. This prevents path traversal attacks.

---

## Server Components vs Client Components

| Component/File | Type | Why |
|----------------|------|-----|
| `app/page.tsx` | Server | Calls `lib/` directly (fs access) |
| `app/watch/[videoId]/page.tsx` | Server | Decodes videoId, reads metadata |
| `app/admin/dashboard/page.tsx` | Server | Scans folders, reads metadata |
| `app/admin/page.tsx` | Client | Login form with state/fetch |
| `components/VideoCard.tsx` | Client | Hover events, video element refs |
| `components/VideoGrid.tsx` | Client | Receives server-fetched data |
| `components/VideoPlayer.tsx` | Client | Vidstack uses browser APIs |
| `components/AdminMetadataForm.tsx` | Client | Form state + fetch |

Server components call `lib/` functions directly — no internal `fetch('/api/...')` round-trips. This is faster and simpler.

---

## Hover Preview State Machine

```
IDLE
  │  mouseEnter
  ▼
LOADING
  video.src = /api/video/[id]
  │  loadedmetadata fires
  ▼
PREVIEWING
  seekToRandom()          ← initial seek
  setInterval(2500ms)     ← jump to new random timestamp every 2.5s
  setTimeout(30000ms)     ← auto-stop after 30s
  │
  ├── mouseLeave → IDLE (stopPreview: pause, src='', clear timers)
  └── 30s elapsed → IDLE (stopPreview)

seekToRandom: picks time between 10%–90% of video duration
```

**Key detail:** On stop, `video.src = ''` is set before `video.load()`. This cancels any in-flight HTTP request to the streaming API, preventing connection accumulation when browsing the grid quickly.

---

## Video Streaming & Seeking

The browser's `<video>` element requires HTTP Range requests to support seeking. The streaming API route handles this:

```
Client: GET /api/video/[id]
        Range: bytes=1048576-2097151

Server: 206 Partial Content
        Content-Range: bytes 1048576-2097151/5242880
        Content-Length: 1048576
        [chunk of file]
```

Implementation uses `fs.createReadStream(filePath, { start, end })` to seek to the exact byte range without reading the whole file.

**MKV note:** MKV files may not seek correctly in Chrome because the seek index can be at the end of the file. `.mp4` and `.webm` with proper indexes seek reliably.

---

## Admin Session

- Login: POST credentials → API validates against `master-config.json` → sets httpOnly cookie `admin_session = base64('authenticated')`
- Protection: `middleware.ts` checks cookie before `/admin/dashboard` and `/api/admin/updateMetadata`
- Logout: POST to `/api/admin/logout` → clears cookie

No JWT, no database, no external auth library. Suitable for a local-network-only tool.

---

## Tech Stack Versions

| Package | Version |
|---------|---------|
| next | ^15.1 |
| react | ^19 |
| @vidstack/react | ^1.12 |
| tailwindcss | ^4 |
| typescript | ^5.7 |
| node | ≥20 (22 recommended) |
