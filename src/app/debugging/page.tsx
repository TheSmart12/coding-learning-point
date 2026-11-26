import Link from 'next/link';
import {ArrowRight,Bug} from 'lucide-react';
import {DEBUGGING_ARTICLES} from '@/lib/debugging-articles';
export const metadata={title:'Debugging library | CodingLearningPoint'};
export default function DebuggingIndex(){return <main className="clp-guides-page clp-career-page">
<header className="clp-guides-header"><p className="clp-eyebrow"><Bug size={17}/> CLP ORIGINAL DEBUGGING LIBRARY</p><h1>Understand the error, then fix it.</h1><p>Verified conceptual explanations with reproducible code, a corrected implementation and the variable-by-variable reason.</p></header>
<div className="clp-learning-grid">{DEBUGGING_ARTICLES.map(article=><article className="clp-library-card" key={article.slug}><span>{article.category}</span><h2>{article.title}</h2><p>{article.summary}</p><Link href={`/debugging/${article.slug}`}>Read explanation <ArrowRight size={17}/></Link></article>)}</div>
</main>}
