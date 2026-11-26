// Deterministic educational retrieval, not an actual model, embedding index, or provider API.
// Everything displayed is computed from the learner's current text input.
export type RetrievalTraceStep = {
  documentNumber: number;
  excerpt: string;
  terms: string[];
  matchingTerms: string[];
  overlap: number;
  score: number;
  explanation: string;
};
export type RetrievalTrace = {
  queryTerms: string[];
  steps: RetrievalTraceStep[];
  results: RetrievalTraceStep[];
  message: string;
};

export function tokenizeForTeaching(input: string): string[] {
  return Array.from(input.toLocaleLowerCase('en').matchAll(/[\p{L}\p{N}]+/gu), match => match[0]);
}

export function runRetrievalTrace(query: string, rawDocuments: string, limit: number): RetrievalTrace {
  const queryTerms = [...new Set(tokenizeForTeaching(query))];
  const documents = rawDocuments.split(/\r?\n/).map(line => line.trim()).filter(Boolean).slice(0, 15);
  if (!queryTerms.length) return {queryTerms, steps: [], results: [], message: 'Enter a nonempty question to calculate retrieval steps.'};
  if (!documents.length) return {queryTerms, steps: [], results: [], message: 'Add at least one text passage, one per line.'};
  const steps = documents.map((excerpt, idx): RetrievalTraceStep => {
    const terms = [...new Set(tokenizeForTeaching(excerpt))];
    const matchingTerms = queryTerms.filter(word => terms.includes(word));
    // Educational lexical overlap: proportion of unique query terms found in the passage.
    const score = matchingTerms.length / queryTerms.length;
    return {
      documentNumber: idx + 1,
      excerpt,
      terms,
      matchingTerms,
      overlap: matchingTerms.length,
      score,
      explanation: `${matchingTerms.length} of ${queryTerms.length} distinct query terms matched. Score = ${matchingTerms.length}/${queryTerms.length} = ${score.toFixed(3)}.`,
    };
  });
  const maxResults = Number.isFinite(limit) ? Math.max(1, Math.min(10, Math.floor(limit))) : 3;
  const results = steps.filter(row => row.score > 0)
    .sort((a,b) => b.score - a.score || a.documentNumber - b.documentNumber)
    .slice(0,maxResults);
  return {
    queryTerms, steps, results,
    message: results.length
      ? `${results.length} passages selected by computed lexical overlap. This does not establish that their claims are true.`
      : 'No passage shares a term with the question. Retrieval returned no evidence; a grounded assistant should abstain.'
  };
}
