'use client';

import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Loader2, Plus, QrCode, ShieldCheck, ExternalLink } from 'lucide-react';
import { Card } from '@/lib/db';

export default function AdminDashboard() {
  const [pin, setPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch(`/api/admin/cards?pin=${pin}`);
      if (res.ok) {
        const data = await res.json();
        setCards(data.cards);
        setIsAuthenticated(true);
      } else {
        setError('PIN Salah. (Hint: 123456)');
      }
    } catch (err) {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  const generateCard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin })
      });
      if (res.ok) {
        const data = await res.json();
        setCards([data.card, ...cards]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getAppUrl = () => {
    if (typeof window !== 'undefined') {
      return window.location.origin;
    }
    return '';
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-neutral-200 w-full max-w-md">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-100 p-3 rounded-full text-blue-600">
              <ShieldCheck size={32} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center text-neutral-900 mb-2">Admin Panel Kartu NFC</h1>
          <p className="text-neutral-500 text-center mb-8">Masukkan PIN Master untuk mengelola dan mencetak kartu fisik.</p>
          
          <form onSubmit={login} className="space-y-4">
            <div>
              <input
                type="password"
                placeholder="Masukkan PIN Admin..."
                className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-center text-xl tracking-[0.5em]"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                maxLength={6}
              />
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <button
              type="submit"
              disabled={loading || pin.length < 4}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Masuk Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Manajemen Kartu NFC</h1>
            <p className="text-neutral-500 mt-1">Buat kartu baru dan pantau status aktivasi.</p>
          </div>
          <button
            onClick={generateCard}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
            Generate Kartu Baru
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => {
            const cardUrl = `${getAppUrl()}/c/${card.id}`;
            return (
              <div key={card.id} className="bg-white rounded-2xl p-6 border border-neutral-200 shadow-sm flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <span className="text-xs font-mono text-neutral-500">{card.id}</span>
                    <div>
                      {card.status === 'activated' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                          Belum Aktif
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="bg-neutral-50 p-2 rounded-lg border border-neutral-100">
                    <QRCodeSVG value={cardUrl} size={64} />
                  </div>
                </div>

                <div className="flex-grow">
                  {card.status === 'activated' ? (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-neutral-900 truncate" title={card.businessName}>
                        {card.businessName}
                      </p>
                      <a 
                        href={card.redirectUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs text-blue-600 hover:underline flex items-center gap-1 truncate"
                      >
                        Link Review Google <ExternalLink size={12} />
                      </a>
                    </div>
                  ) : (
                    <p className="text-sm text-neutral-500 italic">
                      Kartu ini siap di-tap untuk aktivasi pertama kali.
                    </p>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-100 flex gap-2">
                  <a
                    href={cardUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-sm font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <QrCode size={16} /> Simulasi Scan/Tap
                  </a>
                </div>
              </div>
            );
          })}
        </div>
        
        {cards.length === 0 && !loading && (
          <div className="text-center py-20 bg-white rounded-2xl border border-neutral-200 border-dashed">
            <p className="text-neutral-500">Belum ada kartu. Klik "Generate Kartu Baru" untuk memulai.</p>
          </div>
        )}
      </div>
    </div>
  );
}
