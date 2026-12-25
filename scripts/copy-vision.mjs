// Puts MediaPipe's runtime next to the site, so the drowsiness test asks no other server for anything.
import { copyFileSync, readFileSync } from 'node:fs';

const from = 'node_modules/@mediapipe/tasks-vision/';
// The page promises that nothing is sent. Newer versions report their usage to Google, so package.json pins this one.
if (/https:\/\/[\w.]*googleapis/.test(readFileSync(from + 'vision_bundle.mjs', 'utf8'))) {
  throw new Error('This version of @mediapipe/tasks-vision sends usage data. Go back to 0.10.32.');
}
for (const file of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
  copyFileSync(from + 'wasm/' + file, 'public/vision/' + file);
}
