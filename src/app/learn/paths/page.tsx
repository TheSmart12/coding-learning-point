import type { Metadata } from 'next';
import LearnDirectory from '../learn-directory';

export const metadata: Metadata = {
  title: 'Learning Paths | Coding Learning Point',
  description: 'Follow an ordered Python path or work through the assessed University foundations.',
};

export default function LearningPathsPage() {
  return <LearnDirectory view="paths" />;
}
