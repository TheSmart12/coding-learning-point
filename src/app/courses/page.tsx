import type { Metadata } from 'next';
import LearnDirectory from '../learn/learn-directory';

export const metadata: Metadata = {
  title: 'Course Catalogue | Coding Learning Point',
  description: 'Explore published programming courses organised into modules.',
};

export default function CoursesPage() {
  return <LearnDirectory view="courses" />;
}
