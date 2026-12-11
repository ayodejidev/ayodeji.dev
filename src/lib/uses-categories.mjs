// Count top-level products in each category using the parsed Markdown tree.
export default {
  name: 'uses-categories',
  before(root, context) {
    if (!context.fileURL?.pathname.endsWith('/src/content/pages/uses.md')) return;

    const counts = [];
    for (const node of root.children) {
      if (node.type === 'heading' && node.depth === 2) counts.push(0);
      else if (node.type === 'list' && counts.length) counts[counts.length - 1] += node.children.length;
    }
    context.data.astro.frontmatter.usesCategoryCounts = counts;
  },
};
