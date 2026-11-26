import type { Metadata } from 'next';
import LearnDirectory from '../learn/learn-directory';

export const metadata: Metadata = {
  title: 'Tutorials | Coding Learning Point',
  description: 'Browse original coding tutorials by language or topic, from programming and DSA to SQL, software engineering and interviews.',
};

export default function TutorialsPage() {
  return <LearnDirectory view="tutorials" />;
}
