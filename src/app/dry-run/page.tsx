import DryRunLab from '@/components/DryRunLab';
import {DRY_RUN_LABS,type LabKey} from '@/lib/dry-run-engine';
import Link from 'next/link';
import {ArrowLeft,Terminal} from 'lucide-react';
export const metadata={title:'Interactive Code Dry Run Lab | CodingLearningPoint',description:'Trace binary search, two-sum, bubble sort, Kadane and sliding window step by step on your own inputs.'};
export default async function DryRunPage({searchParams}:{searchParams:Promise<{algorithm?:string}>}){const {algorithm}=await searchParams;const initialKey=(DRY_RUN_LABS.some(l=>l.id===algorithm)?algorithm:'binary-search') as LabKey;return <main className="clp-guides-page clp-career-page">
 <Link className="clp-inline-link" href="/courses"><ArrowLeft size={16}/> Courses</Link>
 <header className="clp-guides-header"><p className="clp-eyebrow"><Terminal size={17}/> CODINGLEARNINGPOINT INTERACTIVE LAB</p><h1>Code Dry Run — understand every step</h1><p>Choose a real algorithm, enter your own integers and inspect how variables change at each iteration. The trace is calculated locally from your input; no guessed results and no arbitrary code execution.</p></header>
 <DryRunLab initialKey={initialKey}/>
 </main>;}
