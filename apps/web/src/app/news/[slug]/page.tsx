import { Metadata } from 'next';
import { notFound } from 'next/navigation';

async function getNews(slug: string) {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${apiUrl}/api/news/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

/**
 * Pre-generate all published news pages for static export (`output: 'export'`).
 * If the API is unavailable at build time, returns [] — the home/news-list
 * page still works because it fetches client-side.
 *
 * NOTE: fetches up to 500 articles per page (2 pages max = 1000 total).
 * If you have more than 1000 news articles, increase maxPages or the limit.
 */
export async function generateStaticParams() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const limit = 100;
    const maxPages = 10; // generates up to 1000 articles
    const slugs: Array<{ slug: string }> = [];

    for (let page = 1; page <= maxPages; page++) {
      const res = await fetch(
        `${apiUrl}/api/news?limit=${limit}&page=${page}`,
        { cache: 'no-store' },
      );
      if (!res.ok) break;
      const data = await res.json();
      const items: Array<{ slug: string }> = data.items ?? [];
      slugs.push(...items.map((n) => ({ slug: n.slug })));
      if (page >= (data.pages ?? 1)) break; // no more pages
    }

    return slugs;
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNews(slug);
  if (!news) return { title: 'Новость не найдена' };
  return {
    title: news.metaTitle || news.title,
    description: news.metaDesc || news.excerpt,
    openGraph: {
      title: news.title,
      description: news.excerpt,
      images: news.ogImage ? [news.ogImage] : [],
    },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const news = await getNews(slug);
  if (!news) notFound();

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {news.category && (
        <span className="text-mc-green font-minecraft text-xs">{news.category.name}</span>
      )}
      <h1 className="text-3xl font-bold text-white mt-2 mb-4">{news.title}</h1>
      <div className="text-gray-400 text-sm mb-6">
        {new Date(news.publishedAt).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' })}
      </div>
      {news.imageUrl && (
        <img src={news.imageUrl} alt={news.title} className="w-full rounded mb-6 max-h-64 object-cover" />
      )}
      <div
        className="prose prose-invert max-w-none text-gray-300 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: news.content.replace(/\n/g, '<br/>') }}
      />
    </div>
  );
}
