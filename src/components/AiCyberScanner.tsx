import React, { useState, useEffect } from 'react';
import { Shield, Eye, Cpu, Database, AlertTriangle } from 'lucide-react';

interface AiCyberScannerProps {
  loading: boolean;
  amount: number;
  ip: string;
}

export default function AiCyberScanner({ loading, amount, ip }: AiCyberScannerProps) {
  const [scanIndex, setScanIndex] = useState(0);

  const scanSteps = [
    'درحال بررسی امضای دیجیتال تراکنش (Verifying digital signature)...',
    'استعلام موقعیت جغرافیایی آدرس IP و کشف تونل‌های پروکسی...',
    'بررسی الگوی سرعت پرداخت خریدار (Velocity threshold check)...',
    'آنالیز رفتار هوش مصنوعی با مدل ممیزی ضدکلاهبرداری Gemini...',
    'ساخت تیک پیشگیرانه در دیوار آتش یکپارچه آرتاپِی...',
    'ثبت در زنجیره رویدادهای حسابرسی امنیتی (Audit log logging)...'
  ];

  useEffect(() => {
    if (!loading) {
      setScanIndex(0);
      return;
    }
    const interval = setInterval(() => {
      setScanIndex((prev) => (prev + 1) % scanSteps.length);
    }, 1500);

    return () => clearInterval(interval);
  }, [loading]);

  if (!loading) return null;

  return (
    <div className="bg-slate-950/80 border border-rose-900/40 rounded-xl p-6 flex flex-col items-center justify-center gap-6 animate-pulse relative overflow-hidden">
      {/* Background Matrix-like glow */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.9),rgba(18,24,38,0.95))] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Rotating Radar Circle */}
      <div className="relative w-28 h-28 flex items-center justify-center z-10">
        <div className="absolute inset-0 rounded-full border border-dashed border-rose-500/20 animate-spin" style={{ animationDuration: '8s' }} />
        <div className="absolute inset-2 rounded-full border border-rose-500/30 animate-ping" style={{ animationDuration: '3s' }} />
        <div className="absolute inset-4 rounded-full border border-rose-500/40" />
        
        {/* Glowing sweep bar */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-transparent to-rose-500/20 animate-spin" style={{ animationDuration: '2s' }} />
        
        <Shield className="w-10 h-10 text-rose-500 relative z-20 animate-bounce" />
      </div>

      {/* Progress Indicators & Text */}
      <div className="text-center space-y-2 z-10 w-full max-w-xs">
        <h3 className="text-xs font-black text-rose-400 tracking-wider uppercase flex items-center justify-center gap-1.5 font-mono">
          <Cpu className="w-4 h-4 animate-spin text-rose-400" />
          ACTIVE AI CYBER FRAUD SCANNING
        </h3>
        
        <p className="text-xs text-slate-300 font-sans h-8 leading-relaxed">
          {scanSteps[scanIndex]}
        </p>

        {/* Floating Metrics */}
        <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-800 text-[10px] text-slate-400 font-mono">
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800 text-right">
            <span className="text-slate-500 block">IP Target:</span>
            <span className="font-bold text-slate-300">{ip}</span>
          </div>
          <div className="bg-slate-900/80 p-2 rounded border border-slate-800 text-left">
            <span className="text-slate-500 block">Amount:</span>
            <span className="font-bold text-rose-400">{amount.toLocaleString()} T</span>
          </div>
        </div>
      </div>
    </div>
  );
}
