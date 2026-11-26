import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ClipboardCheck, Code2, FolderKanban, ListTree } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Practice Coding | Coding Learning Point',
  description: 'Write code, trace algorithms, take quizzes and build portfolio projects.',
};

const activities = [
  { title: 'Code Playground', href: '/playground', description: 'Edit HTML, CSS and JavaScript and see the result in your browser.', action: 'Open playground', icon: Code2 },
  { title: 'Algorithm Dry Runs', href: '/dry-run', description: 'Trace loops, array operations and algorithms one step at a time.', action: 'Trace an algorithm', icon: ListTree },
  { title: 'Quizzes', href: '/quizzes', description: 'Check your understanding with questions organised by learning track.', action: 'Browse quizzes', icon: ClipboardCheck },
  { title: 'Portfolio Projects', href: '/projects', description: 'Build a project using an architecture outline and implementation checklist.', action: 'Browse projects', icon: FolderKanban },
];

export default function PracticePage() {
  return (
    <div className="clp-learn-directory clp-practice-directory">
      <header className="clp-learn-heading">
        <h1>Practice coding</h1>
        <p>Put what you learned to work with a coding exercise, quiz or project.</p>
      </header>
      <div className="clp-learn-grid">
        {activities.map(({ title, href, description, action, icon: Icon }) => (
          <article key={href} className="clp-learn-card">
            <Icon size={24} className="clp-learn-icon" aria-hidden="true" />
            <h2>{title}</h2>
            <p>{description}</p>
            <Link className="clp-learn-action" href={href}>{action}<ArrowRight size={16} aria-hidden="true" /></Link>
          </article>
        ))}
      </div>
    </div>
  );
}
