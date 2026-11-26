import Link from 'next/link';
import { ArrowLeft, Braces } from 'lucide-react';
import GenAIRetrievalLab from '@/components/GenAIRetrievalLab';
export const metadata = {title:'GenAI Retrieval Dry Run | CodingLearningPoint',description:'Interactive, locally calculated lexical retrieval trace. No fake LLM outputs or paid model calls.'};
export default function GenAILabPage(){return <main className="clp-guides-page clp-career-page"><Link className="clp-inline-link" href="/genai"><ArrowLeft size={16}/> GenAI courses</Link><header className="clp-guides-header"><p className="clp-eyebrow"><Braces size={17}/> INTERACTIVE RETRIEVAL EXPLANATION</p><h1>Understand retrieval by stepping through real calculations.</h1><p>Change the question and passages to calculate every term comparison and ranking yourself. This is a real educational algorithm, not a claim that a live model produced an answer.</p></header><GenAIRetrievalLab/></main>}
