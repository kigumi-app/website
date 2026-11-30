import pack from '../../data/support.json';
import { AGENDA } from '../contact';
import { renderSummary, renderReadingPage } from './reading-view.mjs';

export function readingContent(lang: 'fr' | 'en', full = false) {
  const corpus = {...pack, contact:{...pack.contact, bookingUrl:AGENDA}};
  const raw = full ? renderReadingPage(corpus, lang) : renderSummary(corpus, lang);
  const main = raw.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1];
  if (!main) throw new Error('Support reading content is missing its main element');
  return main
    .replaceAll(`index.html?lang=${lang}&amp;s=journey`, lang === 'fr' ? '/service-client/' : '/en/recurring-services/')
    .replaceAll(`read.fr.html`, '/service-client/lecture/')
    .replaceAll(`read.en.html`, '/en/recurring-services/read/')
    .replaceAll('scenario-pack.json', '/support/scenario-pack.json')
    .replace(/<a href="scenario-pack\.(fr|en)\.md">[\s\S]*?<\/a>/g, '');
}
