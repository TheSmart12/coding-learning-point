'use client';
import { useMemo, useState } from 'react';
import { runRetrievalTrace } from '@/lib/genai-retrieval-engine';

const STARTING_PASSAGES = [
  'RAG retrieves authorized passages so an answer can cite source evidence.',
  'LoRA fine-tuning updates adapter matrices while preserving frozen base model weights.',
  'MCP tool handlers enforce authorization and validate every requested action.',
  'Evaluation tests factual correctness, retrieval recall and privacy failures separately.',
].join('\n');

export default function GenAIRetrievalLab() {
  const [question, setQuestion] = useState('How does RAG retrieve source evidence?');
  const [documents, setDocuments] = useState(STARTING_PASSAGES);
  const [topK, setTopK] = useState(2);
  const [step, setStep] = useState(0);
  const trace = useMemo(() => runRetrievalTrace(question, documents, topK), [question, documents, topK]);
  const safeStep = Math.min(step, Math.max(0,trace.steps.length-1));
  const focused = trace.steps[safeStep];
  return <div className="clp-dry-layout">
    <section className="clp-lab-card">
      <h2>Input: your own question and passages</h2>
      <p>Every score below is computed locally. This is a lexical-overlap teaching algorithm, not a real LLM, embedding service or live RAG answer.</p>
      <div className="clp-lab-inputs">
        <label>Question<input value={question} maxLength={300} onChange={e=>{setQuestion(e.target.value);setStep(0);}} placeholder="Enter a topic question" /></label>
        <label>Source passages, one per line<textarea className="clp-genai-textarea" value={documents} maxLength={5000} rows={9} onChange={e=>{setDocuments(e.target.value);setStep(0);}} /></label>
        <label>Top K passages<select value={topK} onChange={e=>setTopK(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option value={n} key={n}>{n}</option>)}</select></label>
      </div>
      <p className="clp-muted-note">Tokenizer: Unicode letters and numbers, lowercase, unique query terms. Scoring: matching distinct terms / all distinct query terms. Ties keep original passage order. Stopwords are not filtered. This is a transparent baseline, not a semantic model.</p>
    </section>
    <section className="clp-lab-card" aria-live="polite">
      <h2>Computed dry run</h2>
      <p><strong>Query terms:</strong> {trace.queryTerms.length ? trace.queryTerms.join(', ') : 'None'}</p>
      <p><strong>Passages checked:</strong> {trace.steps.length}</p>
      {focused && <div className="clp-trace-focus"><strong>STEP {safeStep+1}/{trace.steps.length} — Passage {focused.documentNumber}</strong><p>{focused.excerpt}</p><p><strong>Matching terms:</strong> {focused.matchingTerms.length?focused.matchingTerms.join(', '):'None'}</p><p>{focused.explanation}</p></div>}
      <div className="clp-trace-controls"><button type="button" disabled={!focused||safeStep===0} onClick={()=>setStep(v=>Math.max(0,v-1))}>Previous</button><button type="button" disabled={!focused||safeStep>=trace.steps.length-1} onClick={()=>setStep(v=>Math.min(trace.steps.length-1,v+1))}>Next step</button><button type="button" onClick={()=>setStep(0)}>Reset trace</button></div>
      <div className="clp-trace-scroll"><table className="clp-trace-table"><thead><tr><th>Passage</th><th>Matched</th><th>Score</th><th>Term overlap</th></tr></thead><tbody>{trace.steps.map(row=><tr key={row.documentNumber}><td>{row.documentNumber}</td><td>{row.overlap}/{trace.queryTerms.length}</td><td>{row.score.toFixed(3)}</td><td>{row.matchingTerms.join(', ')||'None'}</td></tr>)}</tbody></table></div>
      <p className="clp-trace-result">{trace.message}</p>
      {trace.results.length>0&&<div className="clp-genai-results"><h3>Ranked evidence candidates</h3>{trace.results.map(row=><p key={row.documentNumber}><strong>#{row.documentNumber} · {row.score.toFixed(3)}</strong> — {row.excerpt}</p>)}</div>}
    </section>
  </div>;
}
