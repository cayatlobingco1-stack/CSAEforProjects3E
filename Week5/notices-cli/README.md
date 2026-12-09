# SVHS-LA Campus Notices

Campus notices portal for Santol Vocational High School - Liguay Annex, served by Express.

## Folder layout
```
campus-notices/
  server.js        Express server (API + static files)
  package.json
  public/          index.html, posts.html, login.html, register.html,
                   splash.html, app.js, posts.js, styles.css, images
```

## Run it
```
npm install
node server.js
```
Then open http://localhost:3001 (not by double-clicking the HTML files).
Stop the server with Ctrl+C. After editing `server.js`, stop it and run it again.

## API
| Request | Returns |
| --- | --- |
| GET /api/health | `{"status":"ok"}` |
| GET /api/notices | all notices |
| GET /api/notices/:id | one notice, or 404 |
| GET /api/search?term=... | matching notices |
| anything else | 404 `Route not found` |

## Pages
- `/` splash, login and register, then the notices board
- `/posts.html` Community Posts, fetched from JSONPlaceholder with loading and error handling