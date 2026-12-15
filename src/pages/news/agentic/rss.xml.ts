import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { newsOrigin } from '@lib/news-origin';
import { hasTopic, railLabel } from '@lib/news-topics';

export async function GET(context: APIContext) {
  const news = (await getCollection('news'))
    .filter((post) => hasTopic(post, 'agentic'))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  const site = context.site?.toString() || 'https://openfinance-os.org/';

  return rss({
    title: 'Open Finance OS: agentic access',
    description:
      'News on AI agents and access to bank accounts and payments, from the UAE Open Finance community, newest first.',
    site,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>en-us</language><atom:link href="${new URL('news/agentic/rss.xml', site).toString()}" rel="self" type="application/rss+xml"/>`,
    items: news.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: `${post.data.description || post.data.title} (${post.data.date.toISOString().slice(0, 10)})`,
      link: `/news/${post.id}/`,
      author: post.data.author,
      categories: ['agentic', railLabel(post.data.rail) ?? 'untagged', newsOrigin(post)],
    })),
  });
}
