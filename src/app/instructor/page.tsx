'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { RefreshCw } from 'lucide-react';
import { requestJson } from '@/lib/client-request';
import type { Lesson, Module, TrackType } from '@/lib/types';

type Course = {
  id: string;
  title: string;
  track: TrackType;
  duration: string;
  isPublished: boolean;
  _count?: { modules: number; enrollments: number };
};

type Notice = { text: string; error?: boolean };

const tracks: { value: TrackType; label: string }[] = [
  { value: 'FRONTEND', label: 'Frontend' },
  { value: 'BACKEND', label: 'Backend' },
  { value: 'DATABASE', label: 'Databases' },
  { value: 'DEVOPS', label: 'DevOps' },
  { value: 'FULLSTACK', label: 'Full stack' },
  { value: 'AI', label: 'AI' },
  { value: 'MOBILE', label: 'Mobile' },
  { value: 'CLOUD', label: 'Cloud' },
];

const fieldClass = 'mt-1 block w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white';
const actionClass = 'rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60';
const secondaryClass = 'rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60';
const jsonHeaders = { 'Content-Type': 'application/json' };

function NoticeText({ notice }: { notice: Notice }) {
  return <p role={notice.error ? 'alert' : 'status'} className={notice.error ? 'text-sm text-rose-400' : 'text-sm text-emerald-400'}>{notice.text}</p>;
}

export default function InstructorDashboardPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [listError, setListError] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void requestJson<{ courses: Course[] }>('/api/instructor/courses', 'Could not load courses.', { signal })
      .then(data => {
        if (signal.aborted) return;
        setCourses(data.courses);
        setSelectedCourse(previous => data.courses.find(course => course.id === previous?.id) ?? null);
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        setCourses(null);
        setSelectedCourse(null);
        setListError(error instanceof Error ? error.message : 'Could not load courses.');
      })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);

  function refresh() {
    setListError('');
    setLoading(true);
    setRevision(value => value + 1);
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setBusy('create');
    setNotice(null);
    try {
      const { course } = await requestJson<{ course: Course }>('/api/instructor/courses', 'Could not create the draft.', {
        method: 'POST', headers: jsonHeaders, body: JSON.stringify(body),
      });
      const draft = { ...course, _count: { modules: 0, enrollments: 0 } };
      setCourses(current => [draft, ...(current ?? [])]);
      form.reset();
      setNotice({ text: 'Draft created. Add a module and a lesson before publishing.' });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Could not create the draft.', error: true });
    } finally {
      setBusy(null);
    }
  }

  async function togglePublish(course: Course) {
    setBusy(course.id);
    setNotice(null);
    try {
      const { course: saved } = await requestJson<{ course: Course }>('/api/instructor/courses', 'Could not update the course.', {
        method: 'PATCH', headers: jsonHeaders, body: JSON.stringify({ id: course.id, isPublished: !course.isPublished }),
      });
      setCourses(current => current?.map(item => item.id === saved.id ? { ...item, ...saved } : item) ?? null);
      setNotice({ text: saved.title + (saved.isPublished ? ' was published.' : ' was unpublished.') });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Could not update the course.', error: true });
    } finally {
      setBusy(null);
    }
  }

  const disabled = busy !== null || loading;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Instructor Studio</h1>
          <p className="mt-2 text-sm text-slate-400">Create drafts, edit lessons, and publish courses.</p>
        </div>
        <button type="button" disabled={disabled} onClick={refresh} className={secondaryClass + ' inline-flex items-center gap-2'}>
          <RefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      </header>

      {notice && <NoticeText notice={notice} />}
      {listError && <NoticeText notice={{ text: listError, error: true }} />}

      {courses && <form onSubmit={create} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <h2 className="font-bold text-white">Create a course draft</h2>
        <fieldset disabled={disabled} className="grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
          <label>Course title<input name="title" required maxLength={140} className={fieldClass} /></label>
          <label>Track<select name="track" className={fieldClass}>
            {tracks.map(track => <option key={track.value} value={track.value}>{track.label}</option>)}
          </select></label>
          <label>Difficulty<select name="difficulty" className={fieldClass}>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select></label>
          <label>Duration<input name="duration" maxLength={80} defaultValue="Self-paced" className={fieldClass} /></label>
          <label className="sm:col-span-2">Course description<textarea name="description" rows={3} required maxLength={5000} className={fieldClass} /></label>
        </fieldset>
        <button type="submit" disabled={disabled} className={actionClass}>{busy === 'create' ? 'Saving…' : 'Save draft'}</button>
      </form>}

      <section aria-labelledby="instructor-courses-title" aria-busy={loading} className="space-y-3">
        <h2 id="instructor-courses-title" className="font-bold text-white">Courses</h2>
        {loading && <p role="status" className="text-sm text-slate-400">Loading courses…</p>}
        {!loading && courses?.length === 0 && <p className="rounded-xl border border-slate-800 p-4 text-sm text-slate-400">Create a course draft to start building your curriculum.</p>}
        {courses?.map(course => (
          <article key={course.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="min-w-0">
              <h3 className="break-words font-semibold text-white">{course.title}</h3>
              <p className="mt-1 text-xs text-slate-400">
                {course.isPublished ? 'Published' : 'Draft'} · {tracks.find(track => track.value === course.track)?.label ?? course.track} · {course.duration}
                {course._count && (' · ' + course._count.modules + ' modules · ' + course._count.enrollments + ' enrollments')}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-expanded={selectedCourse?.id === course.id} aria-label={'Curriculum for ' + course.title} disabled={disabled}
                onClick={() => setSelectedCourse(selectedCourse?.id === course.id ? null : course)} className={secondaryClass}>
                Curriculum
              </button>
              <button type="button" disabled={disabled} onClick={() => void togglePublish(course)} className={actionClass}>
                {busy === course.id ? 'Saving…' : course.isPublished ? 'Unpublish' : 'Publish'}
              </button>
            </div>
          </article>
        ))}
      </section>
      {selectedCourse && <CurriculumEditor key={selectedCourse.id} course={selectedCourse} close={() => setSelectedCourse(null)}
        onModuleAdded={() => setCourses(current => current?.map(item => item.id === selectedCourse.id && item._count
          ? { ...item, _count: { ...item._count, modules: item._count.modules + 1 } } : item) ?? null)} />}
    </div>
  );
}

function CurriculumEditor({ course, close, onModuleAdded }: { course: Course; close: () => void; onModuleAdded: () => void }) {
  const [modules, setModules] = useState<Module[] | null>(null);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [editingLesson, setEditingLesson] = useState<{ moduleId: string; lesson: Lesson } | null>(null);
  const [busy, setBusy] = useState<'module' | 'lesson' | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const url = '/api/instructor/courses/' + course.id + '/curriculum';

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void requestJson<{ modules: Module[] }>(url, 'Could not load curriculum.', { signal })
      .then(data => { if (!signal.aborted) setModules(data.modules); })
      .catch((error: unknown) => {
        if (!signal.aborted) setNotice({ text: error instanceof Error ? error.message : 'Could not load curriculum.', error: true });
      })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [url, revision]);

  async function save(event: FormEvent<HTMLFormElement>, kind: 'module' | 'lesson') {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const id = kind === 'module' ? editingModule?.id : editingLesson?.lesson.id;
    const moduleId = editingLesson?.moduleId ?? fields.moduleId;

    setBusy(kind);
    setNotice(null);
    try {
      const response = await requestJson<{ module?: Omit<Module, 'lessons'>; lesson?: Lesson }>(url, 'Could not save curriculum changes.', {
        method: id ? 'PATCH' : 'POST', headers: jsonHeaders, body: JSON.stringify({ ...fields, kind, id }),
      });
      if (response.module) {
        const savedModule = response.module;
        setModules(current => {
          if (!current) return current;
          return id ? current.map(item => item.id === id ? { ...item, ...savedModule } : item) : [...current, { ...savedModule, lessons: [] }];
        });
        if (!id) onModuleAdded();
        setEditingModule(null);
      }
      if (response.lesson) {
        const savedLesson = response.lesson;
        setModules(current => current?.map(item => item.id === moduleId ? {
          ...item,
          lessons: id ? item.lessons.map(lesson => lesson.id === id ? savedLesson : lesson) : [...item.lessons, savedLesson],
        } : item) ?? null);
        setEditingLesson(null);
      }
      form.reset();
      const label = kind === 'module' ? 'Module' : 'Lesson';
      setNotice({ text: label + (id ? ' updated.' : ' added.') });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'Could not save curriculum changes.', error: true });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="curriculum-title" aria-busy={loading} className="scroll-mt-28 space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
      <div className="flex flex-wrap justify-between gap-3">
        <h2 id="curriculum-title" className="break-words text-xl font-bold text-white">Curriculum for {course.title}</h2>
        <button type="button" onClick={close} className={secondaryClass}>Close</button>
      </div>
      {notice && <NoticeText notice={notice} />}
      {loading && <p role="status" className="text-sm text-slate-400">Loading curriculum…</p>}
      {!loading && !modules && <button type="button" className={secondaryClass} onClick={() => {
        setLoading(true);
        setNotice(null);
        setRevision(value => value + 1);
      }}>Retry loading curriculum</button>}

      {modules && <>
        <div className="grid gap-4 md:grid-cols-2">
          <form key={editingModule?.id ?? 'new-module'} onSubmit={event => void save(event, 'module')} className="space-y-3 rounded-xl bg-slate-950 p-4 text-sm text-slate-300">
            <h3 className="font-semibold text-white">{editingModule ? 'Edit module' : 'Add module'}</h3>
            <label className="block">Module title<input name="title" required maxLength={140} defaultValue={editingModule?.title} disabled={busy !== null} className={fieldClass} /></label>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={busy !== null} className={actionClass}>{busy === 'module' ? 'Saving…' : 'Save module'}</button>
              {editingModule && <button type="button" disabled={busy !== null} onClick={() => setEditingModule(null)} className={secondaryClass}>Cancel edit</button>}
            </div>
          </form>
          {modules.length > 0 && <form key={editingLesson?.lesson.id ?? 'new-lesson'} onSubmit={event => void save(event, 'lesson')}
            className="space-y-3 rounded-xl bg-slate-950 p-4 text-sm text-slate-300">
            <h3 className="font-semibold text-white">{editingLesson ? 'Edit lesson' : 'Add lesson'}</h3>
            {!editingLesson && <label className="block">Module<select name="moduleId" required defaultValue="" disabled={busy !== null} className={fieldClass}>
              <option value="">Choose a module</option>
              {modules.map(module => <option key={module.id} value={module.id}>{module.title}</option>)}
            </select></label>}
            <label className="block">Lesson title<input name="title" required maxLength={140} defaultValue={editingLesson?.lesson.title} disabled={busy !== null} className={fieldClass} /></label>
            <label className="block">Duration<input name="duration" required maxLength={40} defaultValue={editingLesson?.lesson.duration ?? '15 min'} disabled={busy !== null} className={fieldClass} /></label>
            <label className="block">Lesson content (Markdown)<textarea name="content" required rows={7} maxLength={30000} defaultValue={editingLesson?.lesson.content} disabled={busy !== null} className={fieldClass} /></label>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={busy !== null} className={actionClass}>{busy === 'lesson' ? 'Saving…' : 'Save lesson'}</button>
              {editingLesson && <button type="button" disabled={busy !== null} onClick={() => setEditingLesson(null)} className={secondaryClass}>Cancel edit</button>}
            </div>
          </form>}
        </div>
        {modules.length === 0 && <p className="text-sm text-slate-400">Add the first module to start creating lessons.</p>}
        {modules.map(module => <article key={module.id} className="space-y-2 rounded-xl border border-slate-800 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="break-words font-semibold text-white">{module.order}. {module.title}</h3>
            <button type="button" disabled={busy !== null} onClick={() => setEditingModule(module)} className={secondaryClass}>Edit module<span className="sr-only"> {module.title}</span></button>
          </div>
          {module.lessons.length === 0 && <p className="text-sm text-slate-400">No lessons in this module yet.</p>}
          {module.lessons.map(lesson => <div key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2 text-sm text-slate-300">
            <span className="break-words">{lesson.order}. {lesson.title} · {lesson.duration}</span>
            <button type="button" disabled={busy !== null} onClick={() => setEditingLesson({ moduleId: module.id, lesson })} className={secondaryClass}>Edit lesson<span className="sr-only"> {lesson.title}</span></button>
          </div>)}
        </article>)}
      </>}
    </section>
  );
}
