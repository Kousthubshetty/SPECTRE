# API Reference

All routes are under `http://localhost:3000/api/`.

---

## `GET /api/videos`

Scans configured video folders and returns the full video list with merged metadata.

**Response** `200 OK`
```json
[
  {
    "videoId": "L1VzZXJzL...",
    "fileName": "movie.mp4",
    "folder": "/media/videos",
    "title": "My Movie",
    "description": "A great film.",
    "tags": ["action", "2024"],
    "thumbnail": "/thumbnails/movie.jpg"
  }
]
```

- `videoId` — base64url-encoded absolute file path; used in all other video URLs
- `title` falls back to `fileName` if no metadata entry exists
- Always returns `Cache-Control: no-store` (live scan on every request)

---

## `GET /api/metadata`

Returns the raw contents of `video-metadata.json`.

**Response** `200 OK`
```json
{
  "movie.mp4": {
    "title": "My Movie",
    "description": "...",
    "tags": ["action"],
    "thumbnail": "/thumbnails/movie.jpg"
  }
}
```

---

## `GET /api/video/[videoId]`

Streams a video file. Supports HTTP Range requests for seeking.

**Headers**

| Header | Example | Description |
|--------|---------|-------------|
| `Range` | `bytes=1048576-` | Request a byte range (standard browser behavior) |

**Responses**

| Status | When |
|--------|------|
| `200 OK` | Full file (no Range header) |
| `206 Partial Content` | Range request fulfilled |
| `400` | Invalid videoId encoding |
| `403` | Decoded path is outside configured folders |
| `404` | File not found on disk |
| `416` | Range not satisfiable |

**206 Response headers**
```
Content-Range: bytes 0-1048575/5242880
Accept-Ranges: bytes
Content-Length: 1048576
Content-Type: video/mp4
```

---

## `POST /api/admin/login`

Validates admin credentials and sets a session cookie.

**Request body**
```json
{ "username": "admin", "password": "admin123" }
```

**Responses**

| Status | Body | When |
|--------|------|------|
| `200 OK` | `{ "success": true }` | Valid credentials; sets `admin_session` cookie |
| `400` | `{ "error": "Missing credentials" }` | Body missing fields |
| `401` | `{ "error": "Invalid credentials" }` | Wrong username/password |

**Cookie set on success**
```
admin_session=YXV0aGVudGljYXRlZA==; HttpOnly; SameSite=Lax; Max-Age=86400; Path=/
```

---

## `POST /api/admin/logout`

Clears the session cookie.

**Response** `200 OK` — `{ "success": true }`

---

## `PUT /api/admin/updateMetadata`

Writes a full metadata object to `video-metadata.json`. Protected — requires valid session cookie.

**Request body**

Tags may be sent as a comma-separated string (from the form) or as an array. The API normalizes both to an array before writing.

```json
{
  "movie.mp4": {
    "title": "My Movie",
    "description": "A great film.",
    "tags": "action, 2024",
    "thumbnail": "/thumbnails/movie.jpg"
  }
}
```

**Responses**

| Status | Body | When |
|--------|------|------|
| `200 OK` | `{ "success": true }` | Written successfully |
| `401` | `{ "error": "Unauthorized" }` | No valid session cookie |
| `500` | `{ "error": "..." }` | File write failed |

> This endpoint replaces the **entire** metadata file with the submitted object. All videos should be included in the request body, not just changed ones.
