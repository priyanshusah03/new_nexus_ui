#!/bin/sh
# Regenerates app.js, styles.css and assets/ from the project's current spatial UI source (project is only read).
# Needs _build/node_modules -> <project>/node_modules (symlink) and the project path in _build/project-path.mjs.
set -e
cd "$(dirname "$0")/.."
rm -f app.js styles.css
find assets -maxdepth 1 -name '*.jpg' -delete 2>/dev/null || true
_build/node_modules/.bin/vite build --config _build/vite.config.mjs
node _build/finish.mjs
