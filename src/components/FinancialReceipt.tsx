import React, { useState } from 'react';
import { Check, Copy, CreditCard, Calendar, Clock, MapPin, Landmark, Mail, FileText, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface FinancialReceiptProps {
  receipt: {
    transactionId: string;
    success: boolean;
    status: 'Success' | 'Failed' | 'Fraud';
    message: string;
    amount: number;
    gateway: string;
    customerEmail: string;
    cardMask: string;
    ipAddress: string;
    location: string;
    timestamp: string;
    riskAnalysis: {
      score: number;
      classification: string;
      flaggedFactors: string[];
    };
  };
}

export default function FinancialReceipt({ receipt }: FinancialReceiptProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyId = () => {
    navigator.clipboard.writeText(receipt.transactionId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative bg-[#0c1322] border border-slate-800 rounded-2xl p-6 shadow-2xl overflow-hidden max-w-md mx-auto w-full font-sans">
      {/* Decorative Ticket-cut margins on left & right */}
      <div className="absolute top-1/2 -left-3 w-6 h-6 bg-[#080b11] rounded-full border-r border-slate-800 -translate-y-1/2 pointer-events-none" />
      <div className="absolute top-1/2 -right-3 w-6 h-6 bg-[#080b11] rounded-full border-l border-slate-800 -translate-y-1/2 pointer-events-none" />

      {/* Ribbon Banner */}
      <div className="absolute -top-10 -right-10 w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 rotate-45 pointer-events-none" />

      {/* Header Info */}
      <div className="text-center pb-5 border-b border-dashed border-slate-800">
        <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 font-mono tracking-widest inline-block mb-3 uppercase">
          ARTAPAY PAYMENT RECEIPT
        </span>
        <h3 className="text-lg font-black text-white">رسید تراکنش پایانه آرتاپی</h3>
        <p className="text-[11px] text-slate-500 mt-1">شماره مرجع مالی متصل به سامانه یکپارچه شاپرک</p>
      </div>

      {/* Status Watermark Stamp */}
      <div className="flex flex-col items-center my-6">
        <div className={`p-3 rounded-full mb-3 shadow-lg ${
          receipt.success 
            ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' 
            : receipt.status === 'Fraud'
              ? 'bg-rose-500/10 border border-rose-500/30 text-rose-400 animate-pulse'
              : 'bg-slate-800 border border-slate-700 text-slate-400'
        }`}>
          {receipt.success ? (
            <CheckCircle2 className="w-8 h-8" />
          ) : (
            <AlertTriangle className="w-8 h-8" />
          )}
        </div>
        
        <h4 className={`text-sm font-black ${
          receipt.success ? 'text-emerald-400' : receipt.status === 'Fraud' ? 'text-rose-400' : 'text-slate-300'
        }`}>
          {receipt.status === 'Success' ? 'تراکنش موفقیت‌آمیز بود' : receipt.status === 'Fraud' ? 'مسدود تقلب ضد فیشینگ' : 'تراکنش ناموفق'}
        </h4>
        <p className="text-xs text-slate-400 text-center px-4 mt-1 leading-relaxed">
          {receipt.message}
        </p>
      </div>

      {/* Grid details */}
      <div className="bg-slate-950/60 rounded-xl border border-slate-900 p-4.5 space-y-3.5 text-xs">
        
        {/* Row 1: Transaction ID */}
        <div className="flex justify-between items-center">
          <span className="text-slate-500">شناسه مرجع (TXID)</span>
          <div className="flex items-center gap-1.5 font-mono">
            <button 
              onClick={handleCopyId}
              className="text-slate-400 hover:text-white transition p-1 bg-slate-900 rounded border border-slate-800"
              title="Copy Transaction ID"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <span className="font-bold text-slate-300 select-all">{receipt.transactionId}</span>
          </div>
        </div>

        {/* Row 2: Amount */}
        <div className="flex justify-between items-center py-2 border-y border-slate-900">
          <span className="text-slate-500">مبلغ پرداخت شده</span>
          <span className="font-mono font-black text-white text-sm bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800">
            {receipt.amount.toLocaleString('fa-IR')} تومان
          </span>
        </div>

        {/* Row 3: Bank Gateway */}
        <div className="flex justify-between items-center">
          <span className="text-slate-500">درگاه بانکی واسط</span>
          <div className="flex items-center gap-1.5 font-medium text-slate-300">
            <Landmark className="w-3.5 h-3.5 text-slate-500" />
            <span>{receipt.gateway}</span>
          </div>
        </div>

        {/* Row 4: Card Mask */}
        <div className="flex justify-between items-center">
          <span className="text-slate-500">کارت بانکی خریدار</span>
          <div className="flex items-center gap-1.5 font-mono text-slate-300">
            <CreditCard className="w-3.5 h-3.5 text-slate-500" />
            <span>{receipt.cardMask}</span>
          </div>
        </div>

        {/* Row 5: Customer Email */}
        <div className="flex justify-between items-center">
          <span className="text-slate-500">آدرس ایمیل خریدار</span>
          <div className="flex items-center gap-1.5 font-mono text-slate-300 truncate max-w-[200px]">
            <Mail className="w-3.5 h-3.5 text-slate-500" />
            <span className="truncate">{receipt.customerEmail}</span>
          </div>
        </div>

        {/* Row 6: Location */}
        <div className="flex justify-between items-center">
          <span className="text-slate-500">لوکیشن و آدرس IP</span>
          <div className="flex items-center gap-1.5 text-slate-300 font-mono text-[11px] text-left">
            <MapPin className="w-3.5 h-3.5 text-slate-500" />
            <span>{receipt.location} ({receipt.ipAddress})</span>
          </div>
        </div>

        {/* Row 7: Date & Time */}
        <div className="flex justify-between items-center">
          <span className="text-slate-500">تاریخ ثبت سیستمی</span>
          <div className="flex items-center gap-1.5 font-mono text-slate-300">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{new Date(receipt.timestamp).toLocaleTimeString('fa-IR')}</span>
          </div>
        </div>

      </div>

      {/* Anti-Fraud analysis block */}
      <div className="mt-4 bg-slate-950 p-4.5 rounded-xl border border-slate-900 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-[11px] font-semibold">ضریب ممیزی آنتی‌فرود آرتا</span>
          </div>
          <span className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-full ${
            receipt.riskAnalysis.score > 70 ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
          }`}>
            امتیاز ریسک: {receipt.riskAnalysis.score}%
          </span>
        </div>

        {receipt.riskAnalysis.flaggedFactors.length > 0 ? (
          <div className="bg-rose-950/10 border border-rose-950/20 p-2.5 rounded text-[10px] text-rose-300 leading-relaxed space-y-1">
            <span className="font-bold block">ملاحظات و عوامل مشکوک شناسایی شده:</span>
            <ul className="list-disc pr-4 space-y-0.5">
              {receipt.riskAnalysis.flaggedFactors.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-[10px] text-emerald-400">
            🛡️ تراکنش با موفقیت از سد آنالیزهای امنیتی شاپرک ۲ عبور کرد. بدون عوارض کلاهبرداری.
          </p>
        )}
      </div>

      {/* Abstract barcode representation */}
      <div className="mt-5 pt-4 border-t border-dashed border-slate-800 flex flex-col items-center">
        <div className="w-full h-8 bg-white/5 relative flex items-center justify-center opacity-60 rounded overflow-hidden">
          {/* Barcode bars */}
          <div className="w-full h-full flex justify-between px-2">
            {[1,3,2,4,1,2,1,5,2,1,4,2,3,1,1,2,4,1,2,3,2,1,4,1,2,3,1,2].map((w, i) => (
              <div key={i} className="bg-slate-300 h-full" style={{ width: `${w * 1.5}px` }} />
            ))}
          </div>
        </div>
        <span className="font-mono text-[9px] text-slate-500 tracking-wider mt-1.5 uppercase select-none">
          ArtaPay Shaparak Integrated Gateway System
        </span>
      </div>

    </div>
  );
}
