export type Project = {
  name: string
  url: string
  date: string
  short: string
}
export type Profile = { site: 'X (Twitter)' | 'GitHub' | 'LinkedIn'; url: string }
export type Content = { email: string; profiles: Profile[]; projects: Project[] }

export const CONTENT: Content = {
  email: 'hello@example.com',
  profiles: [
    { site: 'X (Twitter)', url: 'https://x.com/jahazel16' },
    { site: 'GitHub', url: 'https://github.com/Jahazel' },
    { site: 'LinkedIn', url: 'https://www.linkedin.com/in/jahazel-sanchez-6b402a201/' },
  ],
  projects: [
    {
      name: 'DrillMap',
      url: 'https://drillmap.xyz',
      date: 'August 2026',
      short: 'A study app for the LSAT, the law school entrance exam.',
    },
  ],
}
