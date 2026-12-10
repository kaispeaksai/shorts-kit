# Free 3D Shorts kit

You need Node 20+, Python 3.10 to 3.13, FFmpeg, and Claude Code (connected to a free local model, see the video).

1. Unzip this folder and open a terminal inside it.
2. `npm run setup` (once, downloads the free voice and a browser for rendering)
3. `claude`, then ask: `Read CLAUDE.md. Write story.js: a what-if Short, toon look, a man jumps into a pool of mercury.`
4. `npm run make` gives you `short.mp4`.

Looks: `toon`, `stick`, `block`, `retro`. Other voice: `npm run make -- am_onyx`.
Music: swap `sfx/music.mp3` for your own.
A shot looks wrong? Tell Claude which shot, it edits story.js, then run `npm run make` again.

Includes three.js (MIT). Everything else here is free to use.
