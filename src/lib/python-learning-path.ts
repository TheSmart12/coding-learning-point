export const PYTHON_LEARNING_PATH = {
  id: 'python-learning-path',
  title: 'Python for Beginners',
  description: 'Start with your first Python program, then work with functions, data structures and files.',
  href: '/learn/paths/python',
  steps: [
    { id: 'python-first-steps', outcome: 'Write a small program using variables, decisions, loops and functions.' },
    { id: 'python-foundations', outcome: 'Validate input and use functions to organize a small program.' },
    { id: 'python-data-structures', outcome: 'Choose between lists, tuples, dictionaries and sets as you solve exercises.' },
    { id: 'python-practical-programming', outcome: 'Read and write files, handle errors and test a program.' },
  ],
} as const;
