import React, { useState } from 'react';
import { 
  GitCompare, 
  CheckCircle, 
  AlertOctagon, 
  HelpCircle, 
  RefreshCw, 
  FileCheck, 
  FileSpreadsheet, 
  Coins, 
  Search, 
  TrendingUp, 
  UserCheck, 
  ArrowLeftRight 
} from 'lucide-react';
import { ReconciliationRecord, Transaction, CompanyCard } from '../types';

interface TransactionReconciliationProps {
  records: ReconciliationRecord[];
  transactions: Transaction[];
  cards: CompanyCard[];
  onRunAutoReconciliation: () => Promise<void>;
  onManualReconcile: (recId: string, notes: string) => Promise<void>;
}

export default function TransactionReconciliation({
  records,
  transactions,
  cards,
  onRunAutoReconciliation,
  onManualReconcile
}: TransactionReconciliationProps) {
  const [runningAudit, setRunningAudit] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Matched' | 'MissingDeposit' | 'BypassedLog'>('All');
  
  // Manual reconciliation modal/input states
  const [reconcilingId, setReconcilingId] = useState<string | null>(null);
  const [manualNotes, setManualNotes] = useState('');
  const [resolving, setResolving] = useState(false);

  // Statistics
  const totalRecords = records.length;
  const matchedCount = records.filter(r => r.status === 'Matched').length;
  const missingCount = records.filter(r => r.status === 'MissingDeposit').length;
  const bypassedCount = records.filter(r => r.status === 'BypassedLog').length;
  const matchRate = totalRecords > 0 ? ((matchedCount / totalRecords) * 100).toFixed(1) : '100';

  const handleRunAudit = async () => {
    setRunningAudit(true);
    await onRunAutoReconciliation();
    setRunningAudit(false);
    alert('روند تطبیق تراکنش‌ها و استعلام موجودی کارت‌های بانکی انجام شد. مغایرت‌های خزانه‌داری بروزرسانی گردید.');
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reconcilingId) return;
    setResolving(true);
    await onManualReconcile(reconcilingId, manualNotes);
    setResolving(false);
    setReconcilingId(null);
    setManualNotes('');
    alert('مغایرت مالی مورد نظر با موفقیت تایید و به لیست تطبیق‌ها منتقل شد.');
  };

  // Filter records
  const filteredRecords = records.filter(r => {
    const matchesSearch = 
      (r.systemTxId && r.systemTxId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.cardTxId && r.cardTxId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.amount.toString().includes(searchTerm)) ||
      (r.systemGateway && r.systemGateway.includes(searchTerm));
    
    if (filterStatus === 'All') return matchesSearch;
    return r.status === filterStatus && matchesSearch;
  });

  return (
    <div id="transaction-reconciliation-section" className="flex flex-col gap-6 text-right" dir="rtl">
      {/* Title block */}
      <div className="flex items-center gap-3 bg-slate-900/40 border border-slate-800/60 rounded-3xl p-4 shadow-lg backdrop-blur-sm">
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-2xl text-emerald-400">
          <GitCompare className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h2 className="text-sm font-black text-white">سامانه هوشمند تطبیق تراکنش‌ها و حسابرسی خزانه</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            کنترل دقیق همپوشانی تراکنش‌های درگاه پرداخت با صورت‌حساب کارت‌های بانکی جهت پیشگیری از فرار مالی، تغییر مانده یا تخلفات کارمندان داخلی
          </p>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-4 flex flex-col gap-2">
          <span className="text-[9.5px] text-slate-400 font-black">مجموع مغایرت‌های خزانه</span>
          <div className="flex justify-between items-baseline mt-1">
            <span className="text-xl font-black text-white">{missingCount + bypassedCount} <span className="text-[10px] text-slate-500 font-bold">مورد</span></span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded font-black ${missingCount + bypassedCount === 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400 animate-pulse'}`}>
              {missingCount + bypassedCount === 0 ? 'کاملاً متطابق' : 'نیازمند بررسی'}
            </span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-4 flex flex-col gap-2">
          <span className="text-[9.5px] text-slate-400 font-black">شاخص صحت همگام‌سازی (Match Rate)</span>
          <div className="flex justify-between items-baseline mt-1">
            <span className="text-xl font-black text-emerald-400">% {matchRate}</span>
            <span className="text-[9px] text-slate-500 font-bold">ضریب دقت</span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-4 flex flex-col gap-2">
          <span className="text-[9.5px] text-rose-400 font-black">تراکنش‌های بدون واریز (کسری کارت)</span>
          <div className="flex justify-between items-baseline mt-1">
            <span className="text-xl font-black text-rose-500">{missingCount} <span className="text-[10px] text-slate-500 font-bold">تراکنش</span></span>
            <span className="text-[8.5px] text-slate-500 font-black">ریسک تخلف بالا</span>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-4 flex flex-col gap-2">
          <span className="text-[9.5px] text-amber-500 font-black">واریزهای مشکوک ثبت‌نشده</span>
          <div className="flex justify-between items-baseline mt-1">
            <span className="text-xl font-black text-amber-500">{bypassedCount} <span className="text-[10px] text-slate-500 font-bold">تراکنش</span></span>
            <span className="text-[8.5px] text-slate-500 font-black">دور زدن درگاه</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 Columns: Matching Comparison Table */}
        <div className="xl:col-span-2 flex flex-col gap-4">
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5 shadow-xl">
            {/* Header / Operations */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-slate-900/60">
              <div>
                <h3 className="text-xs font-black text-slate-200">دفتر تطبیق زنده و واریزهای مستقیم</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">مقایسه فاکتورهای سیستمی پذیرنده در برابر گزارش تراکنش زنده کارت خزانه</p>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <button 
                  onClick={handleRunAudit}
                  disabled={runningAudit}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-slate-950 font-black text-[10.5px] px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/20"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${runningAudit ? 'animate-spin' : ''}`} />
                  اجرای ممیزی خودکار زنده
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-3 my-4">
              <div className="relative flex-1">
                <input 
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="جستجو بر اساس شناسه، مبلغ یا درگاه..."
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 pr-9 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                />
                <Search className="w-4 h-4 text-slate-600 absolute right-3 top-2.5" />
              </div>

              <div className="flex gap-1">
                {(['All', 'Matched', 'MissingDeposit', 'BypassedLog'] as const).map(status => {
                  let label = "همه";
                  if (status === 'Matched') label = "تطبیق کامل";
                  else if (status === 'MissingDeposit') label = "کسری واریز کارت";
                  else if (status === 'BypassedLog') label = "ثبت‌نشده در سامانه";

                  return (
                    <button 
                      key={status}
                      onClick={() => setFilterStatus(status)}
                      className={`px-3 py-2 rounded-xl text-[10px] font-bold transition cursor-pointer ${
                        filterStatus === status 
                          ? 'bg-slate-950 border border-slate-800 text-emerald-400' 
                          : 'bg-slate-950/40 border border-slate-900 text-slate-500 hover:bg-slate-950'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reconciliation Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-500 font-bold select-none">
                    <th className="pb-2.5 font-black text-[10px]">تراکنش درگاه سیستم (آرتاپی)</th>
                    <th className="pb-2.5 font-black text-[10px]">تراکنش بانکی کارت خزانه</th>
                    <th className="pb-2.5 font-black text-[10px] text-center">مبلغ تراکنش (ریال)</th>
                    <th className="pb-2.5 font-black text-[10px] text-center">وضعیت همگام‌سازی</th>
                    <th className="pb-2.5 font-black text-[10px] text-left">اقدام عملیاتی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60">
                  {filteredRecords.map(rec => (
                    <tr key={rec.id} className="hover:bg-slate-950/20 transition">
                      {/* System Tx */}
                      <td className="py-3">
                        {rec.systemTxId ? (
                          <div className="flex flex-col">
                            <span className="font-mono text-slate-200 font-bold">{rec.systemTxId}</span>
                            <span className="text-[9px] text-slate-500">{rec.systemGateway || 'درگاه پیش‌فرض'}</span>
                          </div>
                        ) : (
                          <span className="text-amber-500 text-[10px] bg-amber-500/5 border border-amber-500/10 px-2 py-0.5 rounded-lg font-bold">⚠️ غایب در سیستم (Bypassed)</span>
                        )}
                      </td>

                      {/* Card Tx */}
                      <td className="py-3">
                        {rec.cardTxId ? (
                          <div className="flex flex-col">
                            <span className="font-mono text-slate-300 font-bold">{rec.cardTxId}</span>
                            <span className="text-[9px] text-slate-500">{rec.cardBankName || 'حساب خزانه'}</span>
                          </div>
                        ) : (
                          <span className="text-rose-500 text-[10px] bg-rose-500/5 border border-rose-500/10 px-2 py-0.5 rounded-lg font-bold">🚨 فاقد واریز به کارت</span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="py-3 text-center font-mono font-black text-slate-200">
                        {rec.amount.toLocaleString('fa-IR')}
                      </td>

                      {/* Status badge */}
                      <td className="py-3 text-center">
                        <span className={`inline-block text-[9px] px-2 py-0.5 rounded-full font-black ${
                          rec.status === 'Matched' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : rec.status === 'MissingDeposit' 
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse' 
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {rec.status === 'Matched' ? 'تطبیق موفق' : rec.status === 'MissingDeposit' ? 'کسری فیش بانکی' : 'واریز ثبت‌نشده'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 text-left">
                        {rec.status !== 'Matched' ? (
                          <button 
                            onClick={() => {
                              setReconcilingId(rec.id);
                              setManualNotes(`رفع مغایرت دستی تراکنش ${rec.id} توسط مدیریت خزانه داری`);
                            }}
                            className="bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 px-2.5 py-1 rounded-xl text-[10px] font-bold transition cursor-pointer"
                          >
                            رفع مغایرت
                          </button>
                        ) : (
                          <span className="text-[9.5px] text-slate-500 font-bold flex items-center gap-1 justify-end">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> تایید شده
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500 italic text-[11px]">
                        هیچ تراکنش مغایرت‌داری با مشخصات جستجو شده یافت نشد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Manual Resolution Form & Audit Advice */}
        <div className="flex flex-col gap-6">
          
          {/* Reconcile Modal Form */}
          {reconcilingId && (
            <div className="bg-slate-900/40 border border-amber-500/20 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 animate-fadeIn">
              <div className="flex items-center gap-2 pb-1.5 border-b border-amber-500/10">
                <ArrowLeftRight className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-black text-slate-200">فرآیند دستی رفع مغایرت مالی</h3>
              </div>

              <form onSubmit={handleResolveSubmit} className="flex flex-col gap-3">
                <span className="text-[10px] text-slate-400 font-black">شناسه مورد ممیزی:</span>
                <span className="font-mono text-xs text-white bg-slate-950 px-2 py-1 rounded border border-slate-900 text-left block font-bold">{reconcilingId}</span>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-slate-400 font-black">یادداشت توجیهی و علت مغایرت</label>
                  <textarea 
                    value={manualNotes}
                    onChange={e => setManualNotes(e.target.value)}
                    required
                    rows={3}
                    className="bg-slate-950 border border-slate-850 p-2.5 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 leading-relaxed text-right font-medium"
                    placeholder="علت و جزئیات بررسی، مثلاً: پیگیری فیش از شاپرک انجام شد و تایید گردید."
                  />
                </div>

                <div className="flex gap-2">
                  <button 
                    type="submit"
                    disabled={resolving}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-slate-950 font-black text-[10.5px] py-2 rounded-xl transition cursor-pointer"
                  >
                    تایید و رفع مغایرت
                  </button>
                  <button 
                    type="button"
                    onClick={() => setReconcilingId(null)}
                    className="flex-1 bg-slate-950 border border-slate-850 hover:bg-slate-900 text-slate-400 font-black text-[10.5px] py-2 rounded-xl transition cursor-pointer"
                  >
                    انصراف
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Audit Advice Card */}
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5 shadow-xl flex flex-col gap-3.5">
            <div className="flex items-center gap-2 pb-1.5 border-b border-slate-900/60">
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              <h3 className="text-xs font-black text-slate-200">گزارشات ممیزی و هشدارهای مغایرت</h3>
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed">
              تراکنش‌هایی که دارای **"کسری واریز بانکی"** هستند به این معنی است که مشتری در سامانه درگاه، تراکنش را موفق ثبت کرده اما وجوه حاصله هرگز به حساب کارت بانکی خزانه شرکت واریز نشده است. 
            </p>

            <div className="bg-rose-950/10 border border-rose-500/20 rounded-xl p-3 flex flex-col gap-1.5">
              <span className="text-[10px] font-black text-rose-400 block">⚠️ خطر احتمالی نشت داخلی داده‌ها:</span>
              <p className="text-[9px] text-slate-400 leading-relaxed">
                بروز بیش از ۳ مورد کسری واریز در بازه ۲۴ ساعته نشان‌دهنده دستکاری توکن یا تلاش یک کارمند داخلی برای شبیه‌سازی فاکتور صوری است. پرسنل مربوط به تراکنش‌های فوق باید بلافاصله توسط بخش مدیریت پرسنل به حالت **تعلیق** درآیند.
              </p>
            </div>

            <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-3 flex flex-col gap-1.5">
              <span className="text-[10px] font-black text-slate-300 block">شاخص‌های خودکار ممیزی:</span>
              <ul className="text-[9px] text-slate-500 flex flex-col gap-1 list-disc list-inside">
                <li>پایش خودکار کدهای ارجاع بانکی (RRN)</li>
                <li>تطبیق زمانی با تلرانس ۳ دقیقه بین درگاه و کارت</li>
                <li>بررسی تطابق کامل توکن بانکی پذیرنده با شاپرک</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
