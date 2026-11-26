import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Bug, CheckCircle2 } from 'lucide-react';
import { DEBUGGING_ARTICLES } from '@/lib/debugging-articles';
export function generateStaticParams(){return DEBUGGING_ARTICLES.map(article=>({slug:article.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;const article=DEBUGGING_ARTICLES.find(a=>a.slug===slug);
  return {title:article?`${article.title} | CLP Debugging Library`:'Debugging article not found'};
}
export default async function DebuggingPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;const article=DEBUGGING_ARTICLES.find(a=>a.slug===slug);if(!article)notFound();
  return <main className="clp-guides-page clp-learning-detail clp-career-page">
    <Link href="/debugging" className="clp-inline-link"><ArrowLeft size={16}/> All debugging articles</Link>
    <header className="clp-guides-header"><p className="clp-eyebrow"><Bug size={17}/> REAL ERROR EXPLANATION · {article.category}</p>
      <h1>{article.title}</h1><p>{article.summary}</p></header>
    <div className="clp-learning-lessons">
      <section className="clp-guide-card"><h2>What causes this error?</h2><p>{article.cause}</p>
        <h3>Example that reproduces the issue</h3><pre className="clp-lesson-code"><code>{article.broken}</code></pre></section>
      <section className="clp-guide-card"><h2>Working fix</h2><p>{article.fix}</p><pre className="clp-lesson-code"><code>{article.corrected}</code></pre></section>
      <section className="clp-guide-card"><h2>Step-by-step dry run</h2><ol className="list-decimal pl-5 space-y-3">{article.dryRun.map(step=><li key={step}>{step}</li>)}</ol>
        <div className="clp-lesson-checkpoint"><CheckCircle2 size={19}/><p><strong>Practice:</strong> {article.check}</p></div></section>
    </div>
  </main>;
}
