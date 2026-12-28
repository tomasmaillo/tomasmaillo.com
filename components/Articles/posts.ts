export const posts = {
  'raytracer': {
    title: 'Making a raytracer',
    date: '2026-09',
    description: 'Rendering glass, light and motion from scratch in C++',
  },
  'timeline': {
    title: 'Timeline',
    date: '2026-08',
    description: 'A visual history of my projects and GitHub contributions',
  },
  'internships-102': {
    title: 'Internships 102...',
    date: '2026-04',
    description: 'What I wish I’d known before applying for internships',
  },
  'curl': {
    title: 'Deep Learning for Safer Strength Training',
    date: '2025-08',
    description: 'Can a model predict when you’ll fail your next rep?',
  },
  'marked': {
    title: 'Peer feedback in MarkEd',
    date: '2025-06',
    description: 'What students learn by reviewing each other’s essays',
  },
  'books': {
    title: 'My Favourite Books',
    date: '2025-06',
    description: 'Books that changed how I think about people and technology',
  },
  'bucket-list': {
    title: 'Bucket List',
    date: '2025-05',
    description: 'Vote on what I should try next',
  },
  'about-this-website': {
    title: 'About this website',
    date: '2024-09',
    description: 'How this site has changed over the years',
  },
  'what-i-use': {
    title: 'What I use',
    date: '2024-08',
    description: 'The tools and apps I use every day',
  },
  'zephyr-fan-app': {
    title: 'App: Zephyr Fan',
    date: '2024-08',
    description: 'Building a fan that follows you and responds to gestures',
  },
  'vibe-check': {
    title: 'Vibe-Check',
    date: '2024-08',
    description: 'Live audience reactions and comments for presentations',
  },
}

export type ArticleSlug = keyof typeof posts
