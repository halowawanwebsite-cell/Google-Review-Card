export type CardStatus = 'unactivated' | 'activated';

export interface Card {
  id: string;
  status: CardStatus;
  businessName?: string;
  redirectUrl?: string;
  createdAt: number;
  activatedAt?: number;
}

declare global {
  var cardsDb: Map<string, Card> | undefined;
}

export const db = globalThis.cardsDb || new Map<string, Card>();
if (process.env.NODE_ENV !== 'production') globalThis.cardsDb = db;

// Seed some initial data for demonstration
if (db.size === 0) {
  db.set('KARTU-DEMO-1', {
    id: 'KARTU-DEMO-1',
    status: 'activated',
    businessName: 'Kopi Kenangan Senopati',
    redirectUrl: 'https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4',
    createdAt: Date.now() - 100000,
    activatedAt: Date.now() - 50000,
  });
  db.set('KARTU-DEMO-2', {
    id: 'KARTU-DEMO-2',
    status: 'unactivated',
    createdAt: Date.now(),
  });
}
