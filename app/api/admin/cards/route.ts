import { NextResponse } from 'next/server';
import { db, Card } from '@/lib/db';

const ADMIN_PIN = '123456';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pin = searchParams.get('pin');

  if (pin !== ADMIN_PIN) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const cards = Array.from(db.values()).sort((a, b) => b.createdAt - a.createdAt);
  return NextResponse.json({ cards });
}

export async function POST(request: Request) {
  const { pin } = await request.json();

  if (pin !== ADMIN_PIN) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const newId = 'KARTU-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  const newCard: Card = {
    id: newId,
    status: 'unactivated',
    createdAt: Date.now(),
  };

  db.set(newId, newCard);

  return NextResponse.json({ card: newCard });
}
