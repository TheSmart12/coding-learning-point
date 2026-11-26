export const UNIVERSITY_PROGRAMME = {
  title: 'Software Engineering University Track',
  description: 'Study the published computing foundations, then explore the programme roadmap for software engineering.',
  href: '/university',
  track: 'FULLSTACK',
} as const;

export const UNIVERSITY_FOUNDATIONS_PATH = {
  id: 'software-engineering-foundations',
  title: 'Software Engineering Foundations',
  description: 'Learn how computers represent information, trace search algorithms and work with variables and types.',
  href: UNIVERSITY_PROGRAMME.href,
  track: UNIVERSITY_PROGRAMME.track,
  level: 'Beginner',
  certificateScope: 'Computing and programming foundations',
  assessedLessonIds: ['computing-bits-bytes', 'computing-algorithms', 'programming-variables-types'],
  courseIds: ['javascript-foundations', 'dsa-javascript', 'developer-tools-foundations'],
} as const;
