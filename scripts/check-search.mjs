// node scripts/check-search.mjs (Node 22.18 or newer): the command menu finds things the way people type them.
import assert from 'node:assert/strict';
import { search } from '../src/lib/search.ts';

const entries = [
  { title: 'Travel Honeypot', words: 'Python Flask security' },
  { title: 'Go to Çeşme' },
  { title: 'Open résumé', words: 'cv' },
  { title: 'Security Playground' },
  { title: 'IMDB Rating Prediction', words: 'machine learning İzmir ışık' },
];
const names = (query) => search(entries, query).map(({ title }) => title);
assert.equal(names('').length, entries.length);
assert.deepEqual(names('cesme'), ['Go to Çeşme']);
assert.deepEqual(names('RESUME'), ['Open résumé']);
assert.deepEqual(names('izmir isik'), ['IMDB Rating Prediction']);
assert.deepEqual(names('security'), ['Security Playground', 'Travel Honeypot'], 'Names come before other words');
assert.deepEqual(names('honey flask'), ['Travel Honeypot'], 'Every word counts');
assert.deepEqual(names('zebra'), []);
console.log('Checked the search.');
