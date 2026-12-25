/** The shores behind Mert and King. The first one is drawn into /art/day.webp and /art/night.webp. */
export const places = [
  { id: 'alsancak', name: 'Alsancak', view: 'the Kordon and the İzmir Clock Tower', at: [38.437, 27.143], shore: [null, null] },
  {
    id: 'karsiyaka',
    name: 'Karşıyaka',
    view: 'the seafront below Mount Yamanlar',
    at: [38.456, 27.112],
    shore: ['/art/karsiyaka-day.webp', '/art/karsiyaka-night.webp'],
  },
  {
    id: 'cesme',
    name: 'Çeşme',
    view: 'the castle and the windmills of Alaçatı',
    at: [38.324, 26.306],
    shore: ['/art/cesme-day.webp', '/art/cesme-night.webp'],
  },
  {
    id: 'istanbul',
    name: 'İstanbul',
    view: 'Galata Tower and the Bosphorus',
    at: [41.026, 29],
    shore: ['/art/istanbul-day.webp', '/art/istanbul-night.webp'],
  },
] as const;

export type Place = (typeof places)[number];
export const placeKey = 'mac.place';
export const findPlace = (id: string | null): Place => places.find((place) => place.id === id) ?? places[0];
