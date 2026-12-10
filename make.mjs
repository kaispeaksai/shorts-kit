// npm run make -- [voice] [speed] : story.js -> short.mp4 (free voice, sounds, picture)
import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
const [voice = 'am_puck', speed = '1.1'] = process.argv.slice(2);
const music = fs.existsSync('sfx') && fs.readdirSync('sfx').find(f => f.endsWith('.mp3'));
const run = (cmd, args) => { const r = spawnSync(cmd, args, { stdio: 'inherit' }); if (r.status !== 0) { console.error('Stopped at: ' + cmd + ' ' + args.join(' ')); process.exit(1); } };
run('node', ['render.mjs', 'check']);
run('python', ['voice.py', voice, speed]);
run('python', ['mix.py', ...(music ? [music] : [])]);
run('node', ['render.mjs', 'video']);
run('ffmpeg', ['-v', 'error', '-y', '-i', 'silent.mp4', '-i', 'mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', 'short.mp4']);
console.log('Done: short.mp4');
