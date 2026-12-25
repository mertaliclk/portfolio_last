/** Something to find: its name, and other words that lead to it. */
export type Findable = { title: string; words?: string };

// Visitors type "cesme" for Çeşme and "resume" for résumé.
const plain = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı', 'i');

const distance = (text: string, word: string) => {
  const at = text.indexOf(word);
  return at < 0 ? Infinity : at === 0 || /[^a-z0-9]/.test(text[at - 1]) || text.includes(' ' + word) ? 0 : 1;
};

/** Keeps what has every word of the query, the closest names first. */
export function search<T extends Findable>(entries: T[], query: string): T[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return entries
    .map((entry) => {
      const title = plain(entry.title);
      const rest = plain(entry.words ?? '');
      const far = words.reduce((sum, word) => sum + Math.min(distance(title, word), 2 + distance(rest, word)), 0);
      return { entry, far };
    })
    .filter(({ far }) => far < Infinity)
    .sort((a, b) => a.far - b.far)
    .map(({ entry }) => entry);
}
