import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppLink, Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { PeriodOverviewPage } from './pages/PeriodOverviewPage';
import { ArticlePage } from './pages/ArticlePage';
import { ArtworkDetailPage } from './pages/ArtworkDetailPage';
import { SearchPage } from './pages/SearchPage';
import { EventsCalendarPage } from './pages/EventsCalendarPage';
import { WorldArtPage } from './pages/WorldArtPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { SourcesPage } from './pages/SourcesPage';
import {
  AboutPage,
  ContactPage,
  EditorialGuidePage,
  FaqPage,
  SitemapPage,
} from './pages/InfoPages';
import { LegalPage } from './pages/LegalPage';
import { ARTICLES, ARTWORKS, IRAN_PERIODS, WORLD_PERIODS } from './data/encyclopedia';

const WORLD_PERIOD_SLUGS = new Set(WORLD_PERIODS.map((p) => p.slug));

const IRAN_SLUG_ALIASES: Record<string, string> = {
  'sheikh-lotfollah': 'safavid',
  'early-to-seljuk': 'timurid-herat',
};

function parseRoute(rawRoute: string) {
  const [beforeHash, hashPart = ''] = rawRoute.split('#');
  const [rawPath, searchPart = ''] = beforeHash.split('?');
  const pathname = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '');
  const searchParams = new URLSearchParams(searchPart);
  return { pathname, searchParams, hash: hashPart };
}

function getPageTitle(pathname: string): string {
  const base = 'تاریخ هنر مهشید | Mahshid Art';
  if (pathname === '/') return `${base} — دانشنامهٔ تاریخ هنر ایران و جهان`;
  if (pathname.startsWith('/iran-art')) {
    const slug = pathname.split('/')[2] || 'achaemenid';
    const resolved = IRAN_SLUG_ALIASES[slug] || slug;
    const p = IRAN_PERIODS.find((item) => item.slug === resolved);
    return p ? `${p.title} | ${base}` : `هنر ایران | ${base}`;
  }
  if (pathname.startsWith('/world-art')) {
    const slug = pathname.split('/')[2];
    const p = slug ? WORLD_PERIODS.find((item) => item.slug === slug) : null;
    return p ? `${p.title} | ${base}` : `هنر جهان | ${base}`;
  }
  if (pathname.startsWith('/articles')) {
    const slug = pathname.split('/')[2];
    const a = slug ? ARTICLES.find((item) => item.slug === slug) : null;
    return a ? `${a.title} | ${base}` : `مقالات پژوهشی | ${base}`;
  }
  if (pathname.startsWith('/artworks')) {
    const slug = pathname.split('/')[2];
    const w = slug ? ARTWORKS.find((item) => item.slug === slug) : null;
    return w ? `${w.title} | ${base}` : `هنرمندان و آثار | ${base}`;
  }
  if (pathname === '/search') return `جستجوی پیشرفته | ${base}`;
  if (pathname === '/events') return `تقویم رویدادهای هنری | ${base}`;
  if (pathname === '/favorites') return `علاقه‌مندی‌ها و مجموعه‌های شخصی | ${base}`;
  if (pathname === '/glossary') return `واژه‌نامهٔ استاندارد تاریخ هنر | ${base}`;
  if (pathname === '/sources') return `منابع و مآخذ مرکزی | ${base}`;
  if (pathname === '/about') return `درباره ما | ${base}`;
  if (pathname === '/contact') return `تماس با ما | ${base}`;
  if (pathname === '/faq') return `پرسش‌های متداول | ${base}`;
  if (pathname === '/sitemap') return `نقشهٔ سایت | ${base}`;
  if (pathname === '/editorial-guide') return `راهنمای تحریریه | ${base}`;
  if (pathname.startsWith('/legal')) return `قوانین، حریم خصوصی و حقوق تصاویر | ${base}`;
  return base;
}

function NotFoundView() {
  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-page-margin py-16 text-center flex flex-col items-center gap-gutter-md">
      <span
        className="material-symbols-outlined text-[48px] text-indian-red dark:text-dark-accent"
        aria-hidden="true"
      >
        explore_off
      </span>
      <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
        صفحهٔ مورد نظر یافت نشد
      </h1>
      <p className="font-body text-body-lg text-light-on-surface-muted dark:text-dark-on-surface-muted">
        نشانی واردشده در دانشنامهٔ تاریخ هنر مهشید موجود نیست. می‌توانید به صفحهٔ اصلی بازگردید یا در گنجینهٔ مقالات و آثار جستجو کنید.
      </p>
      <div className="flex flex-wrap gap-gutter-sm mt-2">
        <AppLink
          to="/"
          className="px-5 py-2.5 rounded bg-indian-red text-zinc-white font-label text-label-lg"
        >
          بازگشت به خانه
        </AppLink>
        <AppLink
          to="/search"
          className="px-5 py-2.5 rounded border border-light-outline dark:border-dark-outline font-label text-label-lg"
        >
          جستجوی پیشرفته
        </AppLink>
      </div>
    </div>
  );
}

function AppRouter() {
  const { route } = useApp();
  const { pathname, searchParams, hash } = parseRoute(route);

  useEffect(() => {
    document.title = getPageTitle(pathname);
  }, [pathname]);

  const segments = pathname.split('/').filter(Boolean);
  const root = segments[0] || '';
  const subSlug = segments[1];

  const renderPage = () => {
    if (pathname === '/') {
      return <HomePage />;
    }

    if (root === 'iran-art') {
      const resolvedSlug = (subSlug && IRAN_SLUG_ALIASES[subSlug]) || subSlug || 'achaemenid';
      return <PeriodOverviewPage section="iran" periodSlug={resolvedSlug} />;
    }

    if (root === 'world-art') {
      if (subSlug && WORLD_PERIOD_SLUGS.has(subSlug)) {
        return <PeriodOverviewPage section="world" periodSlug={subSlug} />;
      }
      return <WorldArtPage chapterSlug={subSlug} />;
    }

    if (root === 'articles') {
      return <ArticlePage articleSlug={subSlug} />;
    }

    if (root === 'artworks') {
      return <ArtworkDetailPage artworkSlug={subSlug} />;
    }

    if (root === 'search') {
      const q = searchParams.get('q') || '';
      const medium = searchParams.get('medium') || 'همهٔ رسانه‌ها';
      return <SearchPage key={`${q}|${medium}`} initialQuery={q} initialMedium={medium} />;
    }

    if (root === 'events') {
      return <EventsCalendarPage />;
    }

    if (root === 'favorites') {
      return <FavoritesPage />;
    }

    if (root === 'glossary') {
      return <GlossaryPage />;
    }

    if (root === 'sources') {
      return <SourcesPage />;
    }

    if (root === 'about') {
      return <AboutPage />;
    }

    if (root === 'contact') {
      return <ContactPage />;
    }

    if (root === 'faq') {
      return <FaqPage />;
    }

    if (root === 'sitemap') {
      return <SitemapPage />;
    }

    if (root === 'editorial-guide') {
      return <EditorialGuidePage />;
    }

    if (root === 'legal') {
      return <LegalPage focusHash={hash || subSlug} />;
    }

    return <NotFoundView />;
  };

  return <Layout>{renderPage()}</Layout>;
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
