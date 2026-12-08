import { readFile, readdir } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { getPublicEntries, slugFor } from '../../../../lib/content';

const contentRoot = join(process.cwd(), 'src/content');
const types: Record<string, string> = { '.gif': 'image/gif', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

async function assets(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.filter((entry) => !entry.name.startsWith('.')).map((entry) => entry.isDirectory() ? assets(join(directory, entry.name)) : entry.name === 'index.md' ? [] : [join(directory, entry.name)]))).flat();
}

export async function getStaticPaths() {
  const paths = [];
  const [blog, events, featured, projects] = await Promise.all([
    getPublicEntries('blog'), getPublicEntries('events'), getPublicEntries('featured'), getPublicEntries('projects'),
  ]);
  for (const [collection, entries] of [['blog', blog], ['events', events], ['featured', featured], ['projects', projects]] as const) {
    const directory = join(contentRoot, collection);
    for (const entry of entries) {
      const slug = slugFor(entry);
      const entryDirectory = join(directory, slug);
      for (const file of await assets(entryDirectory)) {
        paths.push({ params: { collection, slug, asset: relative(entryDirectory, file).split('\\').join('/') }, props: { file } });
      }
    }
  }
  return paths;
}

export async function GET({ props }: { props: { file: string } }) {
  const type = types[extname(props.file).toLowerCase()] ?? 'application/octet-stream';
  return new Response(await readFile(props.file), { headers: { 'content-type': type, 'cache-control': 'public, max-age=31536000, immutable' } });
}
