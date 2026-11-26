import Link from 'next/link';
import {ArrowLeft,Workflow} from 'lucide-react';
import DataEngineeringPipelineLab from '@/components/DataEngineeringPipelineLab';
export const metadata={title:'Data Pipeline Dry Run | CodingLearningPoint',description:'Edit CSV, inspect validation, deduplication, latest-version reconciliation and computed region totals.'};
export default function PipelineLabPage(){return <main className="clp-guides-page clp-career-page clp-de-page"><header className="clp-guides-header"><p className="clp-eyebrow"><Workflow size={17}/> INTERACTIVE DATA ENGINEERING DRY RUN</p><h1>See exactly how ETL changes every record.</h1><p>Run a complete local CSV to validated orders to deduplicated current state to aggregated totals workflow. The results below are calculated from your input, not hard-coded or fake.</p><Link href="/data-engineering" className="clp-inline-link"><ArrowLeft size={17}/> Data Engineering hub</Link></header><DataEngineeringPipelineLab/></main>}
