import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import ActivationClient from './ActivationClient';

export default async function CardEndpoint({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = resolvedParams.id;
  
  const card = db.get(id);

  if (!card) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-red-100 max-w-sm text-center">
          <div className="text-red-500 mb-4 flex justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <h1 className="text-xl font-bold text-neutral-900 mb-2">Kartu Tidak Valid</h1>
          <p className="text-neutral-500">Kartu ini tidak terdaftar di sistem kami. Pastikan link atau QR code sudah benar.</p>
        </div>
      </div>
    );
  }

  // Auto-redirect if already activated
  if (card.status === 'activated' && card.redirectUrl) {
    redirect(card.redirectUrl);
  }

  // Render Activation UI for the admin if not activated
  return <ActivationClient cardId={id} />;
}
