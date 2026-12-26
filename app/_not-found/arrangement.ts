// Centred, unit-height meshes. Positions are measured from the top left
// of the 1000 × 500 tabletop, angles clockwise in degrees.
export const arrangement = [
  ['rocket', 212, 116, 106, 34, 'My first React Native app tracked SpaceX launches.', 'timeline'],
  ['knight', 155, 194, 75, 31, 'The chess knight from my C++ raytracer.', 'raytracer'],
  ['laptop', 112, 274, 68, -5, 'I used to stream my coding sessions on Twitch.', 'timeline'],
  ['tKey', 188, 276, 56, 6, 'T for Tomas.', 'about-this-website'],
  ['phone', 258, 180, 102, 4, 'A live audience reaction from Vibe-Check.', 'vibe-check'],
  ['ring', 255, 277, 64, 0, 'The silver ring in my raytracer’s focus test.', 'raytracer'],
  ['cube', 316, 280, 40, -8, 'The copper cube my raytracer focuses on first.', 'raytracer'],
  ['book', 254, 365, 91, -6, 'Ready Player One got me hooked on VR.', 'books'],

  ['card', 497, 105, 55, 6, 'I work on Stripe Treasury.', 'now'],
  ['coffee', 415, 150, 65, -12, 'I bet readers a coffee they’d like the tools I use.', 'what-i-use'],
  ['headphones', 578, 148, 79, 24, 'I worked on royalties during my Spotify internship.', 'internships-102'],
  ['watch', 394, 242, 106, -3, 'It’s always 4:04 here.', 'about-this-website'],
  ['mouse', 599, 242, 84, 5, 'You can drag the drawings in my gallery, too.', 'gallery'],
  ['fan', 417, 338, 83, -19, 'Zephyr, our gesture-controlled fan.', 'zephyr-fan-app'],
  ['bucket', 581, 338, 83, 16, 'Visitors vote on what I should do next on my bucket list.', 'bucket-list'],
  ['dumbbell', 500, 390, 101, -89, 'We filmed biceps curls to predict when a rep would fail.', 'curl'],

  ['pencil', 745, 151, 181, 33, 'The drawings people leave in my visitor log book.', 'gallery'],
  ['screwdriver', 781, 158, 134, 35, 'Building Raster 01, my LED display.', 'now'],
  ['flower', 697, 277, 63, 5, 'The flower animation on my Raster screen.', 'now'],
  ['spring', 770, 277, 73, 94, 'I postponed an interview and got a spring week instead.', 'internships-102'],
  ['cursor', 849, 178, 104, -2, 'I’ve been redesigning this site since 2017.', 'about-this-website'],
  ['globe', 847, 276, 68, -12, 'I built BTCGlobe to show Bitcoin transactions in 3D.', 'timeline'],
  ['orb', 910, 278, 42, 0, 'One of the first shapes I raytraced.', 'raytracer'],
  ['mKey', 845, 363, 77, -8, 'M for Maillo.', 'about-this-website'],
] as const

export type Destination = (typeof arrangement)[number][6]

export const titles: Record<Destination, string> = {
  timeline: 'My timeline',
  raytracer: 'Making a raytracer',
  'about-this-website': 'About this website',
  'vibe-check': 'Vibe-Check',
  books: 'My favourite books',
  now: 'What I’m up to',
  'what-i-use': 'What I use',
  'internships-102': 'Internships 102',
  gallery: 'Visitor log book',
  'zephyr-fan-app': 'Zephyr Fan',
  'bucket-list': 'My bucket list',
  curl: 'Safer strength training',
}
