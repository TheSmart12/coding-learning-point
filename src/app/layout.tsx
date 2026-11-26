import type { Metadata } from 'next';
import '@/styles/globals.css';
import '@/styles/clp-global-search.css';
import '@/styles/tutorial-reader.css';
import '@/styles/learn-catalogue.css';
import '@/styles/glass-surfaces.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PointAICopilot from '@/components/PointAICopilot';

export const metadata: Metadata = {
  title: 'CodingLearningPoint | Coding Learning Point Full-Stack LMS',
  description: 'Original programming courses, GenAI and data engineering tutorials, code dry-run labs, and searchable career roadmaps.',
  keywords: ['Next.js LMS', 'Full-stack development', 'Coding Learning Point', 'Learn React', 'Node.js', 'PostgreSQL'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-slate-950 text-slate-100 antialiased selection:bg-brand-500 selection:text-slate-950">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-slate-950 focus:px-4 focus:py-3 focus:text-white">Skip to content</a>
        <Navbar />
        <main className="flex-1 scroll-mt-28" id="main-content" tabIndex={-1}>{children}</main>
        <Footer />
        <PointAICopilot />
      </body>
    </html>
  );
}
