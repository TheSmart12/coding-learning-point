/** Index only real, reachable CLP-authored pages and content already in the repository. */
import { COURSES, PROJECTS } from '@/lib/data';
import { STUDY_GUIDES } from '@/lib/study-guides';
import { GUIDE_LESSONS } from '@/lib/study-guide-lessons';
import { EXTRA_GUIDE_LESSONS } from '@/lib/guide-extensions';
import { LEARNING_COURSES } from '@/lib/career-courses';
import { CAREER_ROADMAPS } from '@/lib/career-roadmaps';
import { DRY_RUN_LABS } from '@/lib/dry-run-engine';
import { DEBUGGING_ARTICLES } from '@/lib/debugging-articles';
import { getPublishedLessons } from '@/lib/university-lessons';
import { UNIVERSITY_PROGRAMME } from '@/lib/university-programme';
import { GUIDE_QUIZZES } from '@/lib/guide-quizzes';
import { BOOKS } from '@/lib/book-catalogue';
import type { SearchDocument } from '@/lib/search-core';

export const STATIC_SEARCH_DOCUMENTS: SearchDocument[] = (() => {
  const docs: SearchDocument[]=[];
  const add=(doc:SearchDocument)=>{if(doc.title.trim()&&doc.href.startsWith('/'))docs.push(doc);};
  for(const course of LEARNING_COURSES) {
    const href=`/learning/${encodeURIComponent(course.id)}`;
    add({id:`learning:${course.id}`,type:course.jobPrep?'interview':'courses',title:course.title,
      excerpt:course.why,body:`${course.track} ${course.level} ${course.lessons.map(l=>`${l.title} ${l.concept}`).join(' ')}`,
      href,keywords:`${course.id} ${course.track}`});
    course.lessons.forEach((lesson,index)=>{
      add({id:`learning-lesson:${course.id}:${index}`,type:'lessons',title:lesson.title,excerpt:lesson.concept,
        body:`${lesson.concept} ${lesson.example} ${lesson.walkthrough}`,keywords:`${course.title} ${course.track}`,
        href:`${href}#module-${index+1}`});
      if(lesson.exercise.trim())add({id:`learning-exercise:${course.id}:${index}`,type:'problems',
        title:`${lesson.title} — practice exercise`,excerpt:lesson.exercise,
        body:`${lesson.exercise} ${lesson.solutionHint}`,keywords:`${course.title} ${course.track}`,
        href:`${href}#module-${index+1}`});
    });
    course.quiz.forEach((question,index)=>add({id:`learning-question:${course.id}:${index}`,type:course.jobPrep?'interview':'problems',
      title:question.question,excerpt:`Practice question in ${course.title}`,body:question.explanation,
      keywords:course.title,href:`${href}#quiz`}));
  }
  const universityLessons = getPublishedLessons();
  add({id:'university-programme',type:'courses',title:UNIVERSITY_PROGRAMME.title,
    excerpt:UNIVERSITY_PROGRAMME.description,href:UNIVERSITY_PROGRAMME.href,
    keywords:universityLessons.map(lesson => lesson.title).join(' ')});
  for(const lesson of universityLessons){
    const href=`/university/learn/${encodeURIComponent(lesson.id)}`;
    add({id:`university-lesson:${lesson.id}`,type:'lessons',title:lesson.title,
      excerpt:lesson.objectives.join('. '),body:lesson.content,
      keywords:`university ${lesson.level} ${lesson.domainId}`,href});
    if(lesson.exercise.trim())add({id:`university-exercise:${lesson.id}`,type:'problems',
      title:`${lesson.title} — applied exercise`,excerpt:lesson.exercise,
      body:lesson.submission,keywords:lesson.domainId,href:`${href}#assignment`});
    lesson.questions.forEach((question,index)=>add({id:`university-quiz:${lesson.id}:${index}`,
      type:'problems',title:question.prompt,excerpt:`Knowledge check in ${lesson.title}`,
      keywords:lesson.title,href:`${href}#knowledge-check`}));
  }
  for (const guide of STUDY_GUIDES){
    const href=`/study-guides/${encodeURIComponent(guide.id)}`;
    const lessons=[...(GUIDE_LESSONS[guide.id]||[]),...(EXTRA_GUIDE_LESSONS[guide.id]||[])];
    add({id:`guide:${guide.id}`,type:'courses',title:guide.title,excerpt:guide.intro,
      body:guide.steps.join(' '),href,keywords:`${guide.id} ${guide.level}`});
    lessons.forEach((lesson,index)=>{
      add({id:`guide-lesson:${guide.id}:${index}`,type:'lessons',title:lesson.heading,
        excerpt:lesson.explanation,body:`${lesson.explanation} ${lesson.code||''} ${lesson.checkpoint}`,
        href:`${href}#lesson-${index+1}`,keywords:guide.title});
      add({id:`guide-exercise:${guide.id}:${index}`,type:'problems',title:`${lesson.heading} — checkpoint`,
        excerpt:lesson.checkpoint,keywords:guide.title,href:`${href}#lesson-${index+1}`});
    });
    GUIDE_QUIZZES[guide.id]?.forEach((question,index)=>add({id:`guide-question:${guide.id}:${index}`,type:'problems',
      title:question.question,excerpt:`Self-check question in ${guide.title}`,keywords:guide.title,
      href:`${href}#self-check`}));
  }
  for(const roadmap of CAREER_ROADMAPS){
    const href=`/roadmaps/${encodeURIComponent(roadmap.id)}`;
    add({id:`roadmap:${roadmap.id}`,type:'roadmaps',title:roadmap.title,excerpt:roadmap.summary,
      body:roadmap.phases.map(p=>`${p.title} ${p.learn} ${p.build}`).join(' '),href,
      keywords:`${roadmap.role} ${roadmap.linkedCourse}`});
    roadmap.phases.forEach((phase,index)=>add({id:`roadmap-step:${roadmap.id}:${index}`,type:'roadmaps',
      title:`${phase.title} — ${roadmap.title}`,excerpt:phase.learn,body:`${phase.learn} ${phase.build} ${phase.done}`,
      href:`${href}#phase-${index+1}`,keywords:roadmap.role}));
  }
  for (const book of BOOKS) {
    add({id:`book:${book.slug}`,type:'books',title:book.title,excerpt:book.description,href:`/books#${encodeURIComponent(book.slug)}`});
    for (const chapter of book.chapters) {
      const accessLabel = chapter.access === 'preview' ? 'Free preview.' : 'Subscriber chapter.';
      add({id:`book-chapter:${book.slug}:${chapter.slug}`,type:'books',title:chapter.title,
        excerpt:`${accessLabel} ${chapter.description}`,
        href:`/books/${encodeURIComponent(book.slug)}/${encodeURIComponent(chapter.slug)}`});
    }
  }
  for(const lab of DRY_RUN_LABS){
    add({id:`dry-run:${lab.id}`,type:'dry-run',title:`${lab.title} — Code Dry Run`,excerpt:lab.description,
      body:`${lab.code} ${lab.invariant} ${lab.complexity}`,
      href:`/dry-run?algorithm=${encodeURIComponent(lab.id)}`,
      keywords:`${lab.id.replace(/-/g,' ')} algorithm step by step dry run variables time complexity`});
  }
  add({id:'genai-retrieval-lab',type:'dry-run',title:'GenAI Retrieval Ranking Dry Run Lab',
    excerpt:'Trace actual lexical term overlap and passage ranking. No embeddings or LLM requests.',
    href:'/genai/lab',keywords:'genai rag retrieval score ranking lexical dry run'});
  add({id:'data-pipeline-lab',type:'dry-run',title:'Data Engineering ETL Pipeline Dry Run',
    excerpt:'Trace CSV validation, deduplication and aggregations for your entered records.',
    href:'/data-engineering/lab',keywords:'etl data engineering deduplicate pipeline dry run csv'});
  for(const course of COURSES){
    const href=`/courses/${encodeURIComponent(course.slug)}`;
    add({id:`legacy-course:${course.slug}`,type:'courses',title:course.title,excerpt:course.description,
      href,keywords:course.track});
    for(const courseModule of course.modules||[]){
      add({id:`legacy-module:${course.slug}:${courseModule.id}`,type:'lessons',title:courseModule.title,
        excerpt:`Course module in ${course.title}`,href:`${href}?module=${encodeURIComponent(courseModule.id)}`,keywords:course.title});
      for(const lesson of courseModule.lessons){
        add({id:`legacy-lesson:${course.slug}:${lesson.id}`,type:'lessons',title:lesson.title,
          excerpt:lesson.content.slice(0,350),body:lesson.content.slice(0,8000),
          href:`${href}?lesson=${encodeURIComponent(lesson.id)}`,keywords:course.title});
      }
    }
  }
  for(const article of DEBUGGING_ARTICLES){
    add({id:`error:${article.slug}`,type:'errors',title:article.title,excerpt:article.summary,
      body:`${article.cause} ${article.fix} ${article.broken} ${article.corrected} ${article.dryRun.join(' ')}`,
      keywords:`${article.category} ${article.slug.replace(/-/g,' ')}`,
      href:`/debugging/${article.slug}`});
  }
  for(const project of PROJECTS){
    const href=`/projects/${encodeURIComponent(project.slug)}`;
    add({id:`project:${project.slug}`,type:'problems',title:project.title,excerpt:project.description,
      body:`${project.techStack.join(' ')} ${project.tasks.join(' ')}`,
      keywords:`${project.track} ${project.difficulty}`,href});
  }
  return docs;
})();

export const PUBLIC_SEARCH_DOCUMENTS = STATIC_SEARCH_DOCUMENTS.filter(doc => !doc.id.startsWith('legacy-'));
