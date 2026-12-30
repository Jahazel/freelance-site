import type { Project } from './content'

export const head = (project: Project | undefined) =>
  project
    ? { title: `${project.name}, Jahazel Sanchez`, description: project.short }
    : {
        title: 'Jahazel Sanchez, web developer',
        description: 'The personal site of Jahazel Sanchez, a web developer: work, and notes on what I learn.',
      }
