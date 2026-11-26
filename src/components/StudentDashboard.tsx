'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { HttpRequestError, requestJson } from '@/lib/client-request';
import type { CourseSummary } from '@/lib/types';
import {
  Activity, ArrowRight, BookOpen, CalendarDays, CheckCircle2, ChevronRight,
  Code2, Compass, Flame, GraduationCap, LayoutDashboard, RefreshCw,
  ShieldCheck, Target, Terminal, Trophy, Zap,
} from 'lucide-react';

type DashboardData = {
  success: boolean;
  profile: { name: string; xp: number; streak: number };
  summary: { completedLessons: number; quizAttempts: number; submissions: number; pendingSubmissions: number; gradedSubmissions: number };
  recentAttempts: { lessonKey: string; score: number; total: number; passed: boolean; createdAt: string }[];
};

const milestones = [
  { title: 'Build your foundations', detail: 'Start with a course or the University track', href: '/courses', icon: BookOpen, color: 'cyan' },
  { title: 'Practice your skills', detail: 'Explore coding quizzes and practical work', href: '/quizzes', icon: Code2, color: 'violet' },
  { title: 'Create a portfolio', detail: 'Apply your learning through projects', href: '/projects', icon: Terminal, color: 'amber' },
];
const sideNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/courses', label: 'Courses', icon: BookOpen },
  { href: '/university', label: 'University track', icon: GraduationCap },
  { href: '/study-guides', label: 'Study guides', icon: Compass },
  { href: '/projects', label: 'Projects', icon: Code2 },
  { href: '/verify-certificate', label: 'Certificates', icon: ShieldCheck },
];

function ProgressRing({ percent, value, color = 'cyan' }: { percent: number; value: string; color?: 'cyan' | 'emerald' | 'amber' }) {
  const stroke = color === 'emerald' ? '#34d399' : color === 'amber' ? '#fb923c' : '#22d3ee';
  const r = 40;
  const circle = 2 * Math.PI * r;
  return (
    <div className="clp-progress-ring" role="img" aria-label={`${value}, ${percent}% of milestone`}>
      <svg viewBox="0 0 112 112" aria-hidden="true">
        <circle cx="56" cy="56" r={r} fill="none" stroke="var(--clp-ring-track)" strokeWidth="9" />
        <circle cx="56" cy="56" r={r} fill="none" stroke={stroke} strokeWidth="9" strokeLinecap="round"
          strokeDasharray={circle} strokeDashoffset={circle * (1 - Math.min(100, Math.max(0, percent)) / 100)}
          transform="rotate(-90 56 56)" className="clp-ring-lit" />
      </svg>
      <span>{value}</span>
    </div>
  );
}

export default function StudentDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [error, setError] = useState('');
  const [needsLogin, setNeedsLogin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [coursesError, setCoursesError] = useState('');
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void requestJson<DashboardData>('/api/university/me', 'Dashboard is temporarily unavailable.', { signal })
      .then(profile => { if (!signal.aborted) setData(profile); })
      .catch((caught: unknown) => {
        if (signal.aborted) return;
        setData(null);
        setNeedsLogin(caught instanceof HttpRequestError && caught.status === 401);
        setError(caught instanceof HttpRequestError ? caught.message : 'Dashboard is temporarily unavailable.');
      })
      .finally(() => { if (!signal.aborted) setLoading(false); });

    void requestJson<{ courses: CourseSummary[] }>('/api/courses', 'Course catalogue is temporarily unavailable.', { signal })
      .then(catalogue => { if (!signal.aborted) setCourses(catalogue.courses.slice(0, 3)); })
      .catch(() => {
        if (signal.aborted) return;
        setCourses([]);
        setCoursesError('Course catalogue is temporarily unavailable.');
      })
      .finally(() => { if (!signal.aborted) setCoursesLoading(false); });
    return () => controller.abort();
  }, [revision]);

  function refresh() {
    setError('');
    setNeedsLogin(false);
    setLoading(true);
    setCoursesError('');
    setCoursesLoading(true);
    setRevision(value => value + 1);
  }

  const xp = data?.profile.xp ?? 0;
  const xpProgress = Math.min(100, Math.max(0, (xp % 100)));
  const stats = [
    { label: 'Total XP', value: xp, icon: Zap, theme: 'emerald' },
    { label: 'Lessons completed', value: data?.summary.completedLessons ?? 0, icon: BookOpen, theme: 'cyan' },
    { label: 'Quiz attempts', value: data?.summary.quizAttempts ?? 0, icon: Target, theme: 'violet' },
    { label: 'Assignments submitted', value: data?.summary.submissions ?? 0, icon: CheckCircle2, theme: 'amber' },
  ];

  return (
    <div className="clp-studio-page">
      <div className="clp-studio-frame">
        <aside className="clp-studio-sidebar" aria-label="Learning navigation">
          <Link href="/" className="clp-side-logo" title="CodingLearningPoint home"><Terminal size={20} /></Link>
          {sideNav.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} title={label} aria-label={label} aria-current={href === '/dashboard' ? 'page' : undefined}
              className={`clp-side-link ${href === '/dashboard' ? 'is-active' : ''}`}>
              <Icon size={19} /><span>{label}</span>
            </Link>
          ))}
        </aside>

        <div className="clp-studio-main">
          <header className="clp-studio-welcome">
            <div>
              <h1>{data ? <>Welcome back, <span>{data.profile.name}</span></> : 'Student dashboard'}</h1>
              <p>Review your learning activity and find your next course or project.</p>
            </div>
            <Link className="clp-neon-action" href="/courses">Browse courses <ArrowRight size={17} /></Link>
          </header>

          {error && <div className="clp-studio-alert" role="alert">{error} {needsLogin ? <Link href="/auth/login?next=%2Fdashboard" className="underline">Sign in</Link> : <button type="button" onClick={refresh}>Retry</button>}</div>}
          {loading && <p className="clp-muted" role="status">Loading your learning data…</p>}

          <div className="clp-studio-grid">
            <section className="clp-studio-feature clp-studio-panel" aria-labelledby="clp-courses-heading" aria-busy={coursesLoading}>
              <div className="clp-panel-heading"><h2 id="clp-courses-heading">Explore coding tracks</h2><Link href="/courses" className="clp-inline-link">View all <ChevronRight size={17}/></Link></div>
              <div className="clp-learning-cards">
                {courses.length ? courses.map((course, i) => (
                  <Link key={course.id} href={`/courses/${course.slug}`} className={`clp-learning-card clp-learning-${i % 3}`}>
                    <div className="clp-learning-tag">{course.track}</div>
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <div className="clp-learning-bottom"><span>{course.difficulty} · {course.duration}</span><ArrowRight size={17}/></div>
                  </Link>
                )) : <div className="clp-empty-state"><BookOpen size={30}/><p role={coursesError ? 'alert' : 'status'}>{coursesLoading ? 'Loading available courses…' : coursesError || 'No published courses available yet.'}</p>{coursesError && <button type="button" className="underline" onClick={refresh}>Retry</button>}<Link href="/study-guides">Browse study guides</Link></div>}
              </div>
            </section>

            {data && <>
            <section className="clp-studio-panel clp-side-panel" aria-labelledby="clp-progress-heading">
              <div className="clp-panel-heading"><h2 id="clp-progress-heading">Learning momentum</h2><Activity size={19}/></div>
              <div className="clp-momentum-center"><ProgressRing percent={xpProgress} value={`${xpProgress}%`}/><div><strong>{xp.toLocaleString()} XP</strong><span>{xpProgress} of next 100 XP milestone</span></div></div>
              <div className="clp-momentum-line"><Flame size={18}/><span>Daily learning streak</span><strong>{data?.profile.streak ?? 0} days</strong></div>
              <div className="clp-momentum-line"><CheckCircle2 size={18}/><span>Graded assignments</span><strong>{data?.summary.gradedSubmissions ?? 0}</strong></div>
              <div className="clp-momentum-line"><CalendarDays size={18}/><span>Awaiting review</span><strong>{data?.summary.pendingSubmissions ?? 0}</strong></div>
            </section>

            <section className="clp-studio-panel clp-stats-panel" aria-labelledby="clp-stats-heading">
              <div className="clp-panel-heading"><h2 id="clp-stats-heading">Student statistics</h2><button className="clp-icon-button" type="button" aria-label="Refresh statistics" disabled={loading} onClick={refresh}><RefreshCw size={16}/></button></div>
              <div className="clp-stats-grid">{stats.map(({ label, value, icon: Icon, theme }) => <div className={`clp-stat-box clp-stat-${theme}`} key={label}><Icon size={19}/><strong>{value.toLocaleString()}</strong><span>{label}</span></div>)}</div>
            </section>

            <section className="clp-studio-panel clp-activity-panel" aria-labelledby="clp-activity-heading">
              <div className="clp-panel-heading"><h2 id="clp-activity-heading">Recent University quiz results</h2><Trophy size={18}/></div>
              <div className="clp-attempt-list">{data?.recentAttempts.length ? data.recentAttempts.slice(0, 4).map((attempt, i) => (
                <div className="clp-attempt" key={`${attempt.lessonKey}-${attempt.createdAt}-${i}`}><span className={`clp-attempt-icon ${attempt.passed ? 'passed' : 'retry'}`}><Trophy size={17}/></span><div><strong>{attempt.lessonKey.replace(/[-_]/g, ' ')}</strong><small>{new Date(attempt.createdAt).toLocaleDateString()}</small></div><span className="clp-score">{attempt.score}%</span></div>
              )) : <div className="clp-empty-state"><Target size={25}/><p>No University quiz attempts yet.</p><Link href="/university">Start a University lesson</Link></div>}</div>
            </section></>}
          </div>

          <section className="clp-studio-panel clp-path-panel" aria-labelledby="clp-plan-heading">
            <div className="clp-panel-heading"><h2 id="clp-plan-heading">Where to start</h2><Compass size={20}/></div>
            <div className="clp-next-grid">{milestones.map(({ title, detail, href, icon: Icon, color }) => (
              <Link key={href} href={href} className={`clp-next-item clp-next-${color}`}><Icon size={22}/><div><strong>{title}</strong><span>{detail}</span></div><ArrowRight size={17}/></Link>
            ))}</div>
          </section>
        </div>
      </div>
    </div>
  );
}
