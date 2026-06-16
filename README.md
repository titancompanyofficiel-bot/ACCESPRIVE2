# ACCESPRIVE2

A private-access redirect page.

## Security Notes

- **Content Security Policy** — A strict CSP is set via `<meta>` tag: only same-origin scripts and styles are allowed; inline code is blocked; framing is denied.
- **Clickjacking protection** — `frame-ancestors 'none'` in CSP plus a JavaScript frame-buster in `redirect.js`.
- **No inline JavaScript** — All JS is in the external `redirect.js` file so the CSP can enforce `script-src 'self'` without `'unsafe-inline'`.
- **Single allowed redirect destination** — The button and the `<meta>` refresh both point to the same URL, defined once in `redirect.js` as `ALLOWED_DESTINATION`.

### Limitations

This page does **not** perform real authentication or authorization. The "Vérification en cours..." message is cosmetic. If actual access control is needed, add server-side authentication (e.g. OAuth, session tokens) or use a hosting provider's built-in auth features.
