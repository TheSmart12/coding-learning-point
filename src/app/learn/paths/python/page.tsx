import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PYTHON_LEARNING_PATH } from '@/lib/python-learning-path';
import { PUBLIC_LEARNING_RESOURCES } from '@/lib/public-learning-catalogue';

export const metadata: Metadata = {
  title: `${PYTHON_LEARNING_PATH.title} | Coding Learning Point`,
  description: PYTHON_LEARNING_PATH.description,
};

export default function PythonPathPage() {
  const steps = PYTHON_LEARNING_PATH.steps.map(step => {
    const resource = PUBLIC_LEARNING_RESOURCES.find(resource => resource.id === step.id);
    if (!resource) throw new Error(`Missing tutorial for Python path step ${step.id}`);
    return { ...step, resource };
  });

  return (
    <div className="clp-learn-directory clp-practice-directory">
      <Link className="clp-learn-action" href="/learn/paths"><ArrowLeft size={17} aria-hidden="true" /> All learning paths</Link>
      <header className="clp-learn-heading">
        <h1>{PYTHON_LEARNING_PATH.title}</h1>
        <p>{PYTHON_LEARNING_PATH.description}</p>
        <Link className="clp-learn-primary" href={steps[0].resource.href}>Start with Python <ArrowRight size={16} aria-hidden="true" /></Link>
      </header>
      <section className="clp-learn-section" aria-labelledby="python-steps-title">
        <div className="clp-learn-section-heading"><h2 id="python-steps-title">Path steps</h2></div>
        <ol className="clp-learn-grid">
          {steps.map((step, index) => (
            <li className="clp-learn-card" key={step.id}>
              <div className="clp-learn-card-label">Step {index + 1} · {step.resource.lessonCount} lessons</div>
              <h3>{step.resource.title}</h3>
              <p>{step.outcome}</p>
              <Link className="clp-learn-action" href={step.resource.href} aria-label={`Read ${step.resource.title}`}>Read tutorial <ArrowRight size={16} aria-hidden="true" /></Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
