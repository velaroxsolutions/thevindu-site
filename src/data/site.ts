// Identity, links and navigation. Every page reads from here.
export const SITE = {
  url: 'https://thevindu.velarox.app',
  name: 'thev',
  full: 'Thevindu Nagasinghe',
  // The +site tag lands in the same inbox. Never written into the HTML as-is; see lib/email.ts.
  email: 'thevindu.edu+site@gmail.com',
  location: 'Edmonton, Alberta',
  handle: '@thev_build',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/thevindu-nagasinghe-9ba2a4342' },
    { label: 'GitHub', href: 'https://github.com/thevindun' },
    { label: 'Instagram', href: 'https://www.instagram.com/thev_build' },
    { label: 'YouTube', href: 'https://www.youtube.com/@thev_build' },
    { label: 'TikTok', href: 'https://www.tiktok.com/@thev_build' },
    { label: 'X', href: 'https://x.com/thev_build' },
  ],
} as const;

// The menu, the lands on the planet and the homepage sections all use these same names.
// `at` is the page that belongs to each section.
export const NAV = [
  { href: '/#now', label: 'Now', at: '' },
  { href: '/#lessons', label: 'Lessons', at: '/lessons' },
  { href: '/#projects', label: 'Projects', at: '/projects' },
  { href: '/#research', label: 'Research', at: '/research' },
  { href: '/#about', label: 'About', at: '/about' },
] as const;
