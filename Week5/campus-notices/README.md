# notices-cli

A small Node.js command-line program to add and list campus notices.
No packages to install, it only uses Node's built-in `fs` and `path`.

## Usage
```
node index.js add "Library hours extended" "The library now closes at 6 PM."
node index.js list
node index.js help
```

Notices are saved in `notices.json` (created on the first `add`).