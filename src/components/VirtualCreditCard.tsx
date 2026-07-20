import React from 'react';
import { CreditCard, ShieldCheck, ShieldAlert, Cpu } from 'lucide-react';

interface VirtualCreditCardProps {
  cardNumber: string;
  email: string;
  gateway: string;
  amount: number;
  status?: 'Success' | 'Failed' | 'Fraud' | null;
}

export default function VirtualCreditCard({
  cardNumber,
  email,
  gateway,
  amount,
  status
}: VirtualCreditCardProps) {
  // Determine card style based on gateway
  const getCardTheme = () => {
    switch (gateway) {
      case 'Saman Bank':
        return {
          bg: 'bg-gradient-to-br from-indigo-950 via-blue-900 to-slate-900',
          logo: '🔵',
          bankName: 'بانک سامان',
          glow: 'shadow-blue-950/50'
        };
      case 'Mellat Bank':
        return {
          bg: 'bg-gradient-to-br from-rose-950 via-red-900 to-stone-900',
          logo: '🔴',
          bankName: 'بانک ملت',
          glow: 'shadow-rose-950/50'
        };
      case 'ZarinPal Proxy':
        return {
          bg: 'bg-gradient-to-br from-amber-950 via-yellow-900 to-slate-950',
          logo: '🟡',
          bankName: 'زرین‌پال درگاه',
          glow: 'shadow-yellow-950/50'
        };
      case 'Shaparak Direct':
        return {
          bg: 'bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950',
          logo: '🟢',
          bankName: 'شبکه شاپرک',
          glow: 'shadow-emerald-950/50'
        };
      default:
        return {
          bg: 'bg-gradient-to-br from-slate-900 via-emerald-950 to-zinc-900',
          logo: '🛡️',
          bankName: 'آرتا پایانه تستی',
          glow: 'shadow-emerald-950/30'
        };
    }
  };

  const theme = getCardTheme();

  // Mask card number nicely: "6037-9912-8843-1256"
  const formatCardNumber = (num: string) => {
    const clean = num.replace(/[-\s]/g, '');
    const parts = [];
    for (let i = 0; i < clean.length; i += 4) {
      parts.push(clean.substring(i, i + 4));
    }
    // Pre-fill rest with dots if not complete
    while (parts.length < 4) {
      parts.push('••••');
    }
    return parts.map(p => p.padEnd(4, '•')).join('   ');
  };

  return (
    <div className="relative group perspective-1000 w-full max-w-sm mx-auto h-52">
      {/* Glow Backing */}
      <div className={`absolute -inset-1 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 opacity-20 blur-lg transition duration-500 group-hover:opacity-40`} />

      {/* Actual Card Body */}
      <div className={`relative w-full h-full rounded-2xl ${theme.bg} p-6 flex flex-col justify-between text-white shadow-2xl transition-all duration-300 ${theme.glow} border border-white/10 select-none overflow-hidden`}>
        {/* Hologram abstract wave overlays */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.06),transparent_60%)] pointer-events-none" />
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        
        {/* Top bar: Bank Name & Network Indicator */}
        <div className="flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <span className="text-xl">{theme.logo}</span>
            <span className="font-sans font-bold text-sm tracking-wide text-white/90">{theme.bankName}</span>
          </div>
          <span className="text-[10px] uppercase font-mono tracking-widest bg-white/10 px-2 py-0.5 rounded-md border border-white/5 backdrop-blur-sm">
            Debit Card
          </span>
        </div>

        {/* Middle bar: Gold Microchip & Wifi Waves */}
        <div className="flex items-center justify-between mt-3 z-10">
          <div className="relative w-11 h-9 bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 rounded-lg shadow-inner overflow-hidden border border-amber-200/30 flex items-center justify-center">
            <Cpu className="w-6 h-6 text-amber-950/70" />
            <div className="absolute inset-0 border-r border-b border-black/10 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-40" />
          </div>
          
          {/* Status Overlay Badge */}
          {status && (
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-md animate-bounce border ${
              status === 'Success' 
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                : status === 'Fraud' 
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' 
                  : 'bg-slate-800/80 text-slate-300 border-slate-700'
            }`}>
              {status === 'Success' ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>تراکنش تایید شده</span>
                </>
              ) : status === 'Fraud' ? (
                <>
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>تقلب مسدود شده</span>
                </>
              ) : (
                <span>ناموفق</span>
              )}
            </div>
          )}
        </div>

        {/* Card Number display */}
        <div className="my-3 font-mono text-lg tracking-widest text-center text-white/95 text-shadow-sm font-medium select-all">
          {formatCardNumber(cardNumber)}
        </div>

        {/* Bottom bar: Email/Holder Name & Amount */}
        <div className="flex justify-between items-end z-10">
          <div className="flex flex-col text-right">
            <span className="text-[9px] text-white/40 uppercase tracking-wider">ایمیل دارنده کارت</span>
            <span className="text-xs font-mono text-white/95 max-w-[180px] truncate">{email || 'buyer@domain.com'}</span>
          </div>

          <div className="flex flex-col text-left">
            <span className="text-[9px] text-white/40 uppercase tracking-wider">مبلغ تراکنش</span>
            <span className="text-sm font-mono font-bold text-emerald-400">
              {amount > 0 ? `${amount.toLocaleString('fa-IR')} ریال` : '۰ ریال'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
