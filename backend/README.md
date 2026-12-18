
# Translation backend (planned)

The backend is intentionally not implemented in this starter. The translation pipeline must be server-side so API credentials are not exposed in the iPhone app.

Planned request contract:

`POST /api/translate-chapter`

```json
{
  "chapterUrl": "https://example.com/chapter/1",
  "targetLanguage": "ar",
  "style": "literary_fusha"
}
```

Planned response:

```json
{
  "status": "queued",
  "jobId": "server-generated-id"
}
```

The eventual worker will need permitted chapter-image retrieval, OCR, context-aware translation, image cleanup, Arabic right-to-left lettering, and result caching. Do not claim that chapter translation works until this pipeline is implemented and tested.
