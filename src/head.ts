import type { Project } from './content'

export const head = (project: Project | undefined) =>
  project
    ? { title: `${project.name}, Jahazel Sanchez`, description: project.short }
    : { title: 'Jahazel Sanchez, web developer', description: 'I’m Jahazel Sanchez, a web developer for small businesses.' }
