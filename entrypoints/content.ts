import { defineContentScript } from '#imports';
import { startContentUi } from '../src/content/app';

export default defineContentScript({
  matches: ['<all_urls>'],
  allFrames: true,
  matchAboutBlank: true,
  matchOriginAsFallback: true,
  runAt: 'document_idle',
  main() {
    startContentUi();
  },
});
