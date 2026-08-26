import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

const ADMIN_PIN = '123456';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = resolvedParams.id;
  
  const { pin, businessName, redirectUrl } = await request.json();

  if (pin !== ADMIN_PIN) {
    return NextResponse.json({ error: 'PIN Admin Salah' }, { status: 401 });
  }

  const card = db.get(id);

  if (!card) {
    return NextResponse.json({ error: 'Kartu tidak ditemukan' }, { status: 404 });
  }

  if (card.status === 'activated') {
    return NextResponse.json({ error: 'Kartu sudah diaktivasi sebelumnya' }, { status: 400 });
  }

  if (!businessName || !redirectUrl) {
    return NextResponse.json({ error: 'Nama bisnis dan link review wajib diisi' }, { status: 400 });
  }

  // Update card
  card.status = 'activated';
  card.businessName = businessName;
  card.redirectUrl = redirectUrl;
  card.activatedAt = Date.now();

  db.set(id, card);

  return NextResponse.json({ success: true, card });
}
