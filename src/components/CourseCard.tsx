import Link from 'next/link';
import type { Course } from '@/lib/types';
import { ArrowRight, BookOpen, Clock3, Layers3 } from 'lucide-react';

const trackNames: Record<string, string> = {
  FRONTEND: 'Frontend', BACKEND: 'Backend', DATABASE: 'Databases', DEVOPS: 'DevOps',
  FULLSTACK: 'Full stack', AI: 'AI & ML', MOBILE: 'Mobile', CLOUD: 'Cloud',
};

export default function CourseCard({ course }: { course: Course }) {
  const theme = ['FRONTEND', 'CLOUD', 'MOBILE'].includes(course.track) ? 'cyan'
    : ['BACKEND', 'DATABASE'].includes(course.track) ? 'emerald' : 'violet';

  return (
    <article className={`clp-course-card clp-course-${theme} group`}>
      <div className="clp-course-card-top">
        <span className="clp-course-track"><Layers3 size={13} /> {trackNames[course.track] || course.track}</span>
        <span className="clp-course-difficulty">{course.difficulty}</span>
      </div>
      <h3>{course.title}</h3>
      <p className="clp-course-description">{course.description}</p>
      <div className="clp-course-meta"><span><Clock3 size={14}/>{course.duration}</span><span><BookOpen size={14}/>{course.modulesCount ?? course.modules?.length ?? 0} modules</span></div>
      <Link href={`/courses/${course.slug}`} className="clp-course-open">Explore course <ArrowRight size={17}/></Link>
    </article>
  );
}
