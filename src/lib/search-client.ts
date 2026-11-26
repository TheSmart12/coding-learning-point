import { searchDocuments, type SearchDocument, type SearchCategory, type SearchResult } from './search-core';

let publicIndex: Promise<SearchDocument[]> | undefined;

export async function searchPublicResources(query: string, category: SearchCategory): Promise<SearchResult[]> {
  publicIndex ??= fetch('/search-index.json', { signal: AbortSignal.timeout(8000) })
    .then(async response => {
      if (!response.ok) throw new Error('Could not load the learning search index.');
      const documents: unknown = await response.json();
      if (!Array.isArray(documents)) throw new Error('Invalid learning search index.');
      return documents as SearchDocument[];
    }).catch(error => {
      publicIndex = undefined;
      throw error;
    });
  return searchDocuments(await publicIndex, query, category, 12);
}
