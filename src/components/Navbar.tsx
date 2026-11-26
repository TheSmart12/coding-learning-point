'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import GlobalSearch from '@/components/GlobalSearch';
import { BookOpen, Code2, GraduationCap, Library, LayoutDashboard, LogIn, LogOut, Menu, Moon, ShieldCheck, Sparkles, Sun, Terminal, X } from 'lucide-react';
import type { UserRole } from '@/lib/auth';

const links = [
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/practice', label: 'Practice', icon: Code2 },
  { href: '/books', label: 'Books', icon: Library },
];

const navigationSections: Record<string, string[]> = {
  '/learn': ['/learn', '/tutorials', '/courses', '/learning', '/study-guides', '/university', '/roadmap', '/roadmaps'],
  '/practice': ['/practice', '/projects', '/playground', '/dry-run', '/quizzes'],
  '/books': ['/books'],
};

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [role, setRole] = useState<UserRole | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const sessionRequest = useRef<AbortController | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const controller = new AbortController();
    sessionRequest.current = controller;
    void fetch('/api/auth/session', { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        const session = response.ok ? await response.json() as { role: UserRole | null } : { role: null };
        if (!controller.signal.aborted) setRole(session.role);
      })
      .catch(() => { if (!controller.signal.aborted) setRole(null); });
    return () => controller.abort();
  }, [pathname]);

  useEffect(() => {
    queueMicrotask(() => {
      let nextTheme = 'dark';
      try { nextTheme = localStorage.getItem('clp_theme') || 'dark'; } catch { /* storage may be unavailable */ }
      const dark = nextTheme !== 'light';
      document.documentElement.classList.toggle('dark', dark);
      setIsDark(dark);
    });
  }, []);

  function toggleTheme() {
    const dark = !isDark;
    setIsDark(dark);
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('clp_theme', dark ? 'dark' : 'light'); } catch { /* ephemeral preference */ }
  }

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return;
    event.preventDefault();
    setOpen(false);
    menuButton.current?.focus();
  }

  async function signOut() {
    setSigningOut(true);
    setSignOutError('');
    sessionRequest.current?.abort();
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      setRole(null);
      setOpen(false);
      router.replace('/');
      router.refresh();
    } catch {
      setSignOutError('Unable to sign out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  }

  const accountLinks = role ? [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ...(role === 'INSTRUCTOR' || role === 'ADMIN' ? [{ href: '/instructor', label: 'Instructor', icon: GraduationCap }] : []),
    ...(role === 'ADMIN' ? [{ href: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
  ] : [];
  const guestLinks = [
    { href: '/auth/login', label: 'Log in', icon: LogIn, className: 'clp-login-link' },
    { href: '/auth/register', label: 'Sign up', icon: Sparkles, className: 'clp-signup-link' },
  ];
  function currentPage(href: string) {
    if (pathname === href) return 'page';
    if (navigationSections[href]?.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`))) return 'location';
  }

  return (
    <nav className="clp-topbar" aria-label="Main navigation">
      <div className="clp-topbar-inner">
        <Link className="clp-top-brand" href="/" aria-label="Coding Learning Point home"><span className="clp-brand-emblem"><Terminal size={19}/></span><span className="clp-brand-words"><strong>Coding<span>LearningPoint</span></strong></span></Link>
        <div className="clp-top-links">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={currentPage(href)}><Icon size={16} aria-hidden="true"/><span>{label}</span></Link>)}</div>
        <div className="clp-top-actions"><GlobalSearch/>
          <button className="clp-theme-toggle" onClick={toggleTheme} type="button" title={isDark ? 'Switch to light mode' : 'Switch to dark mode'} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>{isDark ? <Sun size={17}/> : <Moon size={17}/>}</button>
          {role === null && guestLinks.map(({ href, label, icon: Icon, className }) => <Link className={className} key={href} href={href} aria-current={currentPage(href)}><Icon size={16}/><span>{label}</span></Link>)}
          {role && <Link href="/dashboard" className="clp-login-link" aria-current={currentPage('/dashboard')}><LayoutDashboard size={16}/><span>Dashboard</span></Link>}
          <button ref={menuButton} type="button" className={`clp-mobile-toggle${role ? ' clp-account-toggle' : ''}`} onKeyDown={closeOnEscape} onClick={() => { setOpen(value => !value); setSignOutError(''); }} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="clp-navigation-menu">{open ? <X size={22}/> : <Menu size={22}/>}</button>
        </div>
      </div>
      <div id="clp-navigation-menu" hidden={!open} className={`clp-mobile-links${role ? ' clp-account-menu' : ''}`} onKeyDown={closeOnEscape}>
        {links.map(({ href, label, icon: Icon }) => <Link key={href} className="clp-narrow-nav-link" href={href} aria-current={currentPage(href)} onClick={() => setOpen(false)}><Icon size={17}/>{label}</Link>)}
        {(role ? accountLinks : guestLinks).map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={currentPage(href)} onClick={() => setOpen(false)}><Icon size={17}/>{label}</Link>)}
        {role && <button type="button" className="clp-sign-out" disabled={signingOut} onClick={() => void signOut()}><LogOut size={17}/>{signingOut ? 'Signing out…' : 'Sign out'}</button>}
        {signOutError && <p role="alert" className="col-span-full px-2 text-sm text-rose-500">{signOutError}</p>}
      </div>
    </nav>
  );
}
