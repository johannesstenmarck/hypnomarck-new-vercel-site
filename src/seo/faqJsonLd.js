import { SITE_URL } from './siteConfig.js';

const plain = text => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^- /gm, '').replace(/\s*\n\s*/g, ' ').trim();

/** FAQPage-schema för en sida med frågor och svar. pairs: [[fråga, svar], ...] */
export function getFaqJsonLd(path, pairs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}${path}#faq`,
    url: SITE_URL + path,
    inLanguage: 'sv-SE',
    mainEntity: pairs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: plain(answer) },
    })),
  };
}

/** Frågor och svar ur en artikeltext: varje "## …?"-rubrik med styckena under den. */
export function getArticleFaqPairs(body) {
  const blocks = body.split('\n\n');
  const pairs = [];
  blocks.forEach((block, i) => {
    if (!block.startsWith('## ') || !block.trim().endsWith('?')) return;
    const answer = [];
    for (let j = i + 1; j < blocks.length && !blocks[j].startsWith('## ') && !blocks[j].startsWith('Källa och fördjupning:'); j++) answer.push(blocks[j]);
    const isLast = !blocks.slice(i + 1).some(b => b.startsWith('## '));
    pairs.push([block.slice(3), (isLast ? answer.slice(0, 1) : answer).join('\n')]);
  });
  return pairs;
}
