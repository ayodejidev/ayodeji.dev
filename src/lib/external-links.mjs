/**
 * @param {string | URL | null | undefined} href
 * @param {string | URL} siteUrl
 * @param {string | string[] | null} [rel]
 */
export function externalLinkAttributes(href, siteUrl, rel) {
  if (!href) return {};
  let destination;
  try { destination = new URL(href, siteUrl); } catch { return {}; }
  if (!['http:', 'https:'].includes(destination.protocol) || destination.origin === new URL(siteUrl).origin) return {};

  const tokens = new Set((Array.isArray(rel) ? rel : (rel ?? '').split(/\s+/)).filter(Boolean));
  tokens.add('noopener');
  tokens.add('noreferrer');
  return { target: '_blank', rel: [...tokens].join(' ') };
}

// Render plain Markdown links with the same behaviour as template links.
export function externalLinksPlugin(siteUrl) {
  return {
    name: 'external-links',
    element: {
      filter: ['a'],
      visit(node, context) {
        const attributes = externalLinkAttributes(node.properties?.href, siteUrl, node.properties?.rel);
        for (const [name, value] of Object.entries(attributes)) context.setProperty(node, name, value);
      },
    },
  };
}
