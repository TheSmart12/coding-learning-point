import type { Metadata } from 'next';
import LearnDirectory from './learn-directory';

export const metadata: Metadata = {
  title: 'Learn | Coding Learning Point',
  description: 'Explore coding tutorials, structured courses and guided learning paths.',
};

export default function LearnPage() {
  return <LearnDirectory view="all" />;
}
