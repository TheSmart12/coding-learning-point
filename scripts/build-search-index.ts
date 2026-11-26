import { writeFileSync, mkdirSync } from 'node:fs';
import { PUBLIC_SEARCH_DOCUMENTS } from '../src/lib/search-static';

// Only independently published source-backed pages may be shipped to browsers.
mkdirSync('public', { recursive: true });
writeFileSync('public/search-index.json', JSON.stringify(PUBLIC_SEARCH_DOCUMENTS));
console.log(`Public search index built: ${PUBLIC_SEARCH_DOCUMENTS.length} documents`);
