import { getBlogPosts, getEvents, getPage, getFeaturedContent, getSelectedWork, getContentRecords, getTopics, slugFor } from '../../lib/content';
import { writingMarkdown } from '../../lib/writing-markdown.mjs';
import { getTalkResources } from '../../lib/talk-resources.mjs';
import { site } from '../../data/site';

type Document = { path: string; title: string; description: string; body: string; complete?: boolean };

export async function getStaticPaths() {
  const [posts, events, records, topics, home, blogPage, speakingPage, featuredPage, featuredItems, selectedWork, connectPage] = await Promise.all([
    getBlogPosts(), getEvents(), getContentRecords(), getTopics(),
    getPage('home'), getPage('blog'), getPage('speaking'), getPage('featured'), getFeaturedContent(), getSelectedWork(), getPage('connect'),
  ]);
  const recording = events.find((event) => event.id === 'innersource-by-design' && event.data.videoUrl)?.data.videoUrl;
  const list = (items: typeof records) => items.map((item) => `- [${item.title}](${item.url}): ${item.description}`).join('\n');
  const documents: Document[] = [
    { path: 'index', title: home.data.title, description: home.data.description, body: `${home.body ?? ''}${selectedWork.length ? '\n\n## What I’ve been working on\n\n' + selectedWork.map((item) => `- [${item.title}](${item.url}): ${item.description}`).join('\n') : ''}\n\n[More from me](/featured)\n\n## Writing\n\n${list(records.filter((item) => item.type === 'article'))}\n\n## Talks\n\n${list(records.filter((item) => item.type === 'event' && !selectedWork.some((selected) => selected.url === item.url)))}\n\n[All talks](/speaking)\n\n[Subscribe on Substack](${site.social.substack})` },
    { path: 'connect', title: connectPage.data.title, description: connectPage.data.description, body: `${connectPage.body ?? ''}\n\n## Invite me to speak\n\nWant me to speak at your event? Tell me a little about it, when it’s happening, and who’ll be there.\n\n[Message me on LinkedIn](${site.social.linkedin})\n\n## Book a coffee chat\n\nLet’s talk about developer tools, open source, or something you’re working on.\n\n${connectPage.data.coffeeChatUrl ? `[Book a coffee chat](${connectPage.data.coffeeChatUrl})` : 'Booking link coming soon'}\n\n## Find me online\n\n${Object.entries(site.social).map(([label, url]) => `- [${label}](${url})`).join('\n')}` },
    { path: 'blog', title: blogPage.data.title, description: blogPage.data.description, body: `${blogPage.body ?? ''}\n\n${list(records.filter((item) => item.type === 'article'))}` },
    { path: 'guides', title: 'Technical guides', description: 'Step-by-step guides, with examples you can try as you go.', body: list(records.filter((item) => item.writingKind === 'guide')) },
    { path: 'blog/articles', title: 'Articles', description: 'Things I’ve learned from building software and spending time in developer communities.', body: list(records.filter((item) => item.writingKind === 'article')) },
    { path: 'speaking', title: speakingPage.data.title, description: speakingPage.data.description, body: `${recording ? `[Watch a talk](${recording})\n\n` : ''}[Invite me to speak](/connect#speaking-inquiries)\n\n${list(records.filter((item) => item.type === 'event'))}` },
    { path: 'featured', title: featuredPage.data.title, description: featuredPage.data.description, body: `${featuredPage.body ?? ''}\n\n${featuredItems.map((item) => `- [${item.title}](${item.url}): ${item.description}`).join('\n')}` },
    ...posts.map((entry) => ({ path: `blog/${slugFor(entry)}`, title: entry.data.title, description: entry.data.description,
      body: writingMarkdown({ title: entry.data.title, description: entry.data.description, author: entry.data.author,
        publishedAt: entry.data.publishedAt.toISOString(), url: `${site.url}/blog/${slugFor(entry)}`,
        body: entry.body ?? '', mediaBase: `${site.url}/content-media/blog/${slugFor(entry)}/`,
        guide: entry.data.kind === 'guide' ? entry.data.guide : undefined }), complete: true })),
    ...events.map((entry) => ({ path: `speaking/${slugFor(entry)}`, title: entry.data.title, description: entry.data.description, body: `${entry.data.event} · ${entry.data.location} · ${entry.data.date.toISOString()}\n\n${entry.body ?? ''}\n\n${[...getTalkResources({ slidesUrl: entry.data.slidesUrl, videoUrl: entry.data.videoUrl, resources: entry.data.resources }), ...(entry.data.eventUrl ? [{ label: 'Event', url: entry.data.eventUrl }] : [])].map(({ label, url }) => `[${label}](${url})`).join('\n\n')}`.replace(/(\]\()\.\/([^\s)]+)(\))/gu, `$1/content-media/events/${slugFor(entry)}/$2$3`) })),
    ...topics.map((topic) => ({ path: `topics/${topic.tag}`, title: topic.label, description: `Writing, speaking, projects, and featured work about ${topic.label}.`, body: list(records.filter((item) => item.tags.includes(topic.tag))) })),
  ];
  // All source collections above are filtered by the same public-content helpers as HTML.
  return documents.map((document) => ({ params: { path: document.path }, props: { source: document.complete ? document.body : `---\ntitle: ${JSON.stringify(document.title)}\ndescription: ${JSON.stringify(document.description)}\n---\n\n# ${document.title}\n\n${document.body.trim()}\n` } }));
}

export function GET({ props }: { props: { source: string } }) {
  return new Response(props.source, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
}
