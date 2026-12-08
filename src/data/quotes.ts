export interface QuoteItem {
  id: string;
  text: string;
  attribution: string;
}

export const CURATED_QUOTES: QuoteItem[] = [
  {
    id: 'binary',
    text: 'There are 10 kinds of people. Those who know binary and those who don’t.',
    attribution: 'Folk Computer Science',
  },
  {
    id: 'simplicity',
    text: 'Simplicity is prerequisite for reliability.',
    attribution: 'Edsger W. Dijkstra',
  },
  {
    id: 'good-design',
    text: 'Good design is as little design as possible.',
    attribution: 'Dieter Rams',
  },
  {
    id: 'talk-cheap',
    text: 'Talk is cheap. Show me the code.',
    attribution: 'Linus Torvalds',
  },
  {
    id: 'abstraction',
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    attribution: 'Harold Abelson',
  },
  {
    id: 'hardware-soul',
    text: 'People who are really serious about software should make their own hardware.',
    attribution: 'Alan Kay',
  },
  {
    id: 'perfection',
    text: 'Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.',
    attribution: 'Antoine de Saint-Exupery',
  },
];

export function getNextQuoteIndex(currentIndex: number, total: number = CURATED_QUOTES.length): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}
