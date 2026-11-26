import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight,ArrowUpRight,CheckCircle2,Map} from 'lucide-react';
import {CAREER_ROADMAPS} from '@/lib/career-roadmaps';
export function generateStaticParams(){return CAREER_ROADMAPS.map(r=>({slug:r.id}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const road=CAREER_ROADMAPS.find(x=>x.id===slug);return {title:road?`${road.title} | CodingLearningPoint`:'Roadmap not found'};}
export default async function RoadmapPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const road=CAREER_ROADMAPS.find(x=>x.id===slug);if(!road)notFound();
return <main className="clp-guides-page clp-career-page clp-learning-detail"><Link href="/roadmaps" className="clp-inline-link"><ArrowLeft size={17}/> All roadmaps</Link><header className="clp-guides-header"><p className="clp-eyebrow"><Map size={16}/> {road.role.toUpperCase()} · UPDATED {road.updated}</p><h1>{road.title}</h1><p>{road.summary}</p><p className="clp-learning-detail-count">{road.phases.length} practical stages · {road.level}</p></header>
 <div className="clp-roadmap-timeline">{road.phases.map((phase,i)=><section key={phase.title} id={`phase-${i+1}`} className="clp-guide-card clp-roadmap-phase"><span className="clp-guide-tag">STAGE {i+1} OF {road.phases.length}</span><h2>{phase.title}</h2><p><strong>Learn:</strong> {phase.learn}</p><p><strong>Build:</strong> {phase.build}</p><div className="clp-lesson-checkpoint"><CheckCircle2 size={19}/><p><strong>Finish this stage only when:</strong> {phase.done}</p></div></section>)}</div>
<section className="clp-guide-card clp-learning-project"><h2>Put this roadmap into practice</h2><p>Open the connected CLP course for actual lesson text and exercises. An external reference is included for independently checking current ecosystem guidance.</p><div className="clp-content-shortcuts"><Link href={`/learning/${road.linkedCourse}`}>Open matching CLP course <ArrowRight size={16}/></Link><a href={road.source} target="_blank" rel="noopener noreferrer">Reference roadmap <ArrowUpRight size={16}/></a></div></section></main>;
}
