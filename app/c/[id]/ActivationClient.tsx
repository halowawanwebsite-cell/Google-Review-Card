'use client';

import { useState } from 'react';
import { Loader2, ShieldAlert, Store, Link as LinkIcon, CheckCircle2 } from 'lucide-react';
import { Card } from '@/lib/db';

export default function ActivationClient({ cardId }: { cardId: string }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pin, setPin] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '123456') { // In a real app, verify securely via API before proceeding
      setError('');
      setStep(2);
    } else {
      setError('PIN Admin Salah. Coba lagi.');
    }
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/cards/${cardId}/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, businessName, redirectUrl }),
      });

      if (res.ok) {
        setStep(3);
      } else {
        const data = await res.json();
        setError(data.error || 'Gagal aktivasi kartu');
      }
    } catch (err) {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-8 rounded-3xl shadow-lg border border-neutral-100 w-full max-w-md">
        
        {step === 1 && (
          <div className="animate-in fade-in zoom-in duration-300">
            <div className="flex justify-center mb-6">
              <div className="bg-amber-100 p-4 rounded-full text-amber-600">
                <ShieldAlert size={36} />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center text-neutral-900 mb-2">Kartu Belum Aktif</h1>
            <p className="text-neutral-500 text-center mb-8 text-sm">
              Kartu ini baru. Masukkan PIN Admin Anda untuk mendaftarkan dan menghubungkan kartu ini ke profil bisnis Anda.
            </p>
            
            <form onSubmit={handleVerifyPin} className="space-y-4">
              <div>
                <input
                  type="password"
                  placeholder="PIN Admin..."
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-center tracking-[0.5em] text-lg"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  maxLength={6}
                  required
                />
              </div>
              {error && <p className="text-red-500 text-sm text-center font-medium">{error}</p>}
              <button
                type="submit"
                className="w-full bg-neutral-900 hover:bg-black text-white font-medium py-3.5 rounded-xl transition-colors"
              >
                Verifikasi & Lanjut
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h1 className="text-2xl font-bold text-neutral-900 mb-2">Hubungkan Bisnis</h1>
            <p className="text-neutral-500 mb-8 text-sm">
              Cari nama bisnis Anda atau tempelkan link Google Review secara langsung agar pelanggan langsung diarahkan.
            </p>
            
            <form onSubmit={handleActivate} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-neutral-700">Nama Bisnis</label>
                <div className="relative">
                  <Store className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                  <input
                    type="text"
                    placeholder="Contoh: Kopi Kenangan Senopati"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-neutral-700">Link Google Review</label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-3 text-neutral-400" size={18} />
                  <textarea
                    placeholder="https://search.google.com/local/writereview?placeid=..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all min-h-[100px] resize-none"
                    value={redirectUrl}
                    onChange={(e) => setRedirectUrl(e.target.value)}
                    required
                  />
                </div>
                <p className="text-xs text-neutral-500 mt-1">Pastikan link ini langsung mengarah ke popup review Google.</p>
              </div>

              {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
              
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 rounded-xl transition-colors disabled:opacity-50 flex justify-center items-center gap-2 mt-4"
              >
                {loading ? <Loader2 className="animate-spin" /> : 'Aktifkan Kartu Permanen'}
              </button>
            </form>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in zoom-in duration-300 text-center py-6">
            <div className="flex justify-center mb-6">
              <div className="bg-green-100 p-4 rounded-full text-green-600">
                <CheckCircle2 size={48} />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-neutral-900 mb-2">Kartu Berhasil Diaktifkan!</h1>
            <p className="text-neutral-500 mb-8 text-sm">
              Mulai sekarang, siapa pun yang men-tap atau menscan kartu ini akan langsung diarahkan ke halaman review <strong>{businessName}</strong>.
            </p>
            <a
              href={redirectUrl}
              className="inline-block w-full bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-medium py-3.5 rounded-xl transition-colors"
            >
              Uji Coba Redirect Sekarang
            </a>
          </div>
        )}

      </div>
    </div>
  );
}
