import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

const origin = 'https://www.oneweb.social';
const pages = [
  ['/', 'OneWeb4All | Digital Accessibility and Education', 'Explore OneWeb4All’s accessibility tools, practical guides, and community education. Read about Dhanvin Ganeshkumar and the work behind Swype AI.'],
  ['/partnerships', 'Partnerships | OneWeb4All', 'Partner with OneWeb4All on digital accessibility education and outreach. Read the partnership overview and contact the team.'],
  ['/learning-hub', 'Learning Hub | OneWeb4All', 'Learn digital accessibility through interactive lessons and quizzes in the OneWeb4All Learning Hub.'],
  ['/digital-accessibility-guide', 'Digital Accessibility Guide | OneWeb4All', 'Preview Digital Accessibility in Practice, the OneWeb4All handbook on making websites easier for everyone to use, and request the full guide.'],
  ['/five-accessibility-essentials', 'Five Accessibility Essentials | OneWeb4All', 'Use five simple accessibility checks to review your website in ten minutes. Open the OneWeb4All quick-start guide.'],
  ['/flyers', 'Digital Accessibility Flyers | OneWeb4All', 'Download four free OneWeb4All flyers about digital accessibility, common barriers, and ways to help people access the web.'],
];
const template = await readFile('dist/index.html', 'utf8');
const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
try {
  const { default: App } = await server.ssrLoadModule('/src/App.tsx');
  for (const [pathname, title, description] of pages) {
    const url = origin + pathname;
    const organization = { '@type': 'Organization', '@id': origin + '/#organization', name: 'OneWeb4All', url: origin + '/', logo: origin + '/logoimage.png' };
    const website = { '@type': 'WebSite', '@id': origin + '/#website', name: 'OneWeb4All', url: origin + '/', publisher: { '@id': organization['@id'] } };
    const page = { '@type': 'WebPage', '@id': url + '#webpage', name: title, url, description, isPartOf: { '@id': website['@id'] } };
    if (pathname === '/') page.mentions = { '@type': 'Person', name: 'Dhanvin Ganeshkumar', sameAs: 'https://globalteacherprize.org/news/global-student-prize-finalists/2025-finalists-global-student-prize/1886/1886-Dhanvinkumar-Ganeshkumar' };
    const head = [
      '<title>' + title + '</title>',
      '<link rel="canonical" href="' + url + '">',
      '<meta name="description" content="' + description + '">',
      ...Object.entries({ type: 'website', site_name: 'OneWeb4All', title, description, url, image: origin + '/logoimage.png' }).map(([key, value]) => '<meta property="og:' + key + '" content="' + value + '">'),
      '<meta name="twitter:card" content="summary">',
      '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': [organization, website, page] }) + '</script>',
    ].join('\n');
    const content = renderToString(createElement(App, { pathname }));
    const html = template.replace(/<title>.*?<\/title>/, () => head).replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>');
    await writeFile('dist' + (pathname === '/' ? '/index' : pathname) + '.html', html);
  }
  await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.map(([path]) => '<url><loc>' + origin + path + '</loc></url>').join('\n') + '</urlset>');
  await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');
} finally {
  await server.close();
}
