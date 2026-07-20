import React, { useState, useMemo } from 'react';
import { Search, FileText, CheckCircle2, AlertTriangle, ArrowUpRight, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { Transaction } from '../types';

interface TransactionLedgerProps {
  transactions: Transaction[];
  formatToman: (num: number) => string;
}

export default function TransactionLedger({ transactions, formatToman }: TransactionLedgerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Success' | 'Failed' | 'Fraud'>('All');

  const stats = useMemo(() => {
    const successCount = transactions.filter(t => t.status === 'Success').length;
    const fraudCount = transactions.filter(t => t.status === 'Fraud').length;
    const failedCount = transactions.filter(t => t.status === 'Failed').length;
    const totalAmount = transactions.filter(t => t.status === 'Success').reduce((sum, t) => sum + t.amount, 0);

    const statusChartData = [
      { name: 'تراکنش موفق', value: successCount, color: '#10b981' },
      { name: 'مسدود تقلب', value: fraudCount, color: '#f43f5e' },
      { name: 'تراکنش ناموفق', value: failedCount, color: '#64748b' },
    ].filter(item => item.value > 0);

    return {
      successCount,
      fraudCount,
      failedCount,
      totalAmount,
      statusChartData
    };
  }, [transactions]);

  // Filter logic
  const filtered = transactions.filter((t) => {
    const matchesSearch = 
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.cardMask.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.gateway.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === 'All') return matchesSearch;
    return t.status === statusFilter && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-5 animate-fadeIn">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            ریز تراکنش‌ها و تاریخچه ریسک درگاه
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            بررسی تمامی پرداخت‌های متصل به درگاه این پذیرنده به همراه تحلیل هدرها، شناسه کارت و جزییات فایروال ضد تقلب
          </p>
        </div>
        
        {/* Status Filters */}
        <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
          {(['All', 'Success', 'Failed', 'Fraud'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition cursor-pointer ${
                statusFilter === filter 
                  ? 'bg-emerald-600 text-white shadow shadow-emerald-900/40' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {filter === 'All' ? 'همه' : filter === 'Success' ? 'موفق' : filter === 'Failed' ? 'ناموفق' : 'مسدود تقلب'}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Analytics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-slate-900/15 border border-slate-800/60 p-5 rounded-2xl shadow-xl backdrop-blur-sm">
        
        {/* Stat metrics */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-950/40 border border-slate-900/80 p-4 rounded-xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-bold block mb-1">مجموع گردش مالی موفق ثبت شده:</span>
            <div>
              <span className="text-base font-black text-emerald-400 font-mono block mb-1">
                {formatToman(stats.totalAmount)}
              </span>
              <p className="text-[10px] text-slate-500">مجموع دریافتی‌های تایید شده پذیرنده</p>
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-900/80 p-4 rounded-xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-bold block mb-1">ممیزی امنیتی لایه فایروال:</span>
            <div>
              <span className="text-base font-black text-rose-400 font-mono block mb-1">
                {stats.fraudCount} مورد مسدود تقلب
              </span>
              <p className="text-[10px] text-slate-500">حملات کارت به کارت و فیشینگ دفع شده</p>
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-900/80 p-4 rounded-xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-bold block mb-1">تعداد کل درخواست‌ها:</span>
            <div>
              <span className="text-base font-black text-white font-mono block mb-1">
                {transactions.length} تراکنش کل
              </span>
              <p className="text-[10px] text-slate-500">شامل موفق، ناموفق، و فیلترهای ضدکلاهبرداری</p>
            </div>
          </div>

          <div className="bg-slate-950/40 border border-slate-900/80 p-4 rounded-xl flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-bold block mb-1">نرخ کارکرد ایمن (SLA):</span>
            <div>
              <span className="text-base font-black text-indigo-400 font-mono block mb-1">
                99.98% Available
              </span>
              <p className="text-[10px] text-slate-500">اتصال بلادرنگ به شبکه‌های بانکی عامل</p>
            </div>
          </div>
        </div>

        {/* Status Pie Chart */}
        <div className="bg-[#070a13] border border-slate-900/80 p-4 rounded-xl flex flex-col justify-between items-center relative overflow-hidden">
          <span className="text-[10px] text-slate-500 font-bold self-start mb-2 block text-right">سهم سلامت تراکنش‌ها:</span>
          {stats.statusChartData.length > 0 ? (
            <div className="w-full h-32 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.statusChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={45}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {stats.statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0c0f1a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-black text-slate-300 font-mono">{transactions.length}</span>
                <span className="text-[8px] text-slate-500">تراکنش</span>
              </div>
            </div>
          ) : (
            <div className="text-[11px] text-slate-600 py-10">تراکنشی جهت تحلیل آماری یافت نشد.</div>
          )}
          <div className="flex gap-3 text-[9px] mt-2 select-none">
            <span className="flex items-center gap-1 text-emerald-400 font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> موفق</span>
            <span className="flex items-center gap-1 text-rose-400 font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> مسدود</span>
            <span className="flex items-center gap-1 text-slate-500 font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> ناموفق</span>
          </div>
        </div>

      </div>

      {/* Search Bar filter */}
      <div className="relative group">
        <Search className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 group-focus-within:text-emerald-400 transition-colors" />
        <input 
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="جستجو بر اساس شناسه تراکنش، ایمیل مشتری، جزییات فاکتور، یا شماره کارت..."
          className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500/50 text-xs pr-10 pl-4 py-3 rounded-xl outline-none focus:ring-1 focus:ring-emerald-500/30 text-right text-slate-200 transition-all shadow-inner"
        />
      </div>

      {/* Main Table Ledger */}
      <div className="border border-slate-800 rounded-xl bg-slate-900/10 overflow-hidden shadow-2xl backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold border-b border-slate-800/80">
              <tr>
                <th className="p-3.5">شناسه تراکنش</th>
                <th className="p-3.5">تاریخ و ساعت</th>
                <th className="p-3.5">مبلغ پرداختی</th>
                <th className="p-3.5">درگاه واسط</th>
                <th className="p-3.5">کارت خریدار</th>
                <th className="p-3.5">ایمیل مشتری</th>
                <th className="p-3.5">شرح فاکتور</th>
                <th className="p-3.5">آدرس IP / لوکیشن</th>
                <th className="p-3.5">شاخص ریسک</th>
                <th className="p-3.5">وضعیت نهایی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-emerald-400 select-all">{tx.id}</td>
                  <td className="p-3.5 text-slate-400">
                    {new Date(tx.timestamp).toLocaleString('fa-IR')}
                  </td>
                  <td className="p-3.5 font-bold text-white font-mono">{formatToman(tx.amount)}</td>
                  <td className="p-3.5 text-slate-400 font-medium">{tx.gateway}</td>
                  <td className="p-3.5 font-mono text-slate-400">{tx.cardMask}</td>
                  <td className="p-3.5 text-slate-400 font-mono truncate max-w-[150px]" title={tx.customerEmail}>
                    {tx.customerEmail}
                  </td>
                  <td className="p-3.5 text-slate-400 truncate max-w-[120px]" title={tx.description}>
                    {tx.description}
                  </td>
                  <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                    {tx.ipAddress}
                    <div className="text-[10px] text-slate-500 mt-0.5">{tx.location}</div>
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-12 bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            tx.riskScore > 70 ? 'bg-rose-500' : tx.riskScore > 30 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${tx.riskScore}%` }}
                        ></div>
                      </div>
                      <span className={`font-bold font-mono text-[10px] ${
                        tx.riskScore > 70 ? 'text-rose-400' : tx.riskScore > 30 ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        {tx.riskScore}%
                      </span>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[10px] border ${
                      tx.status === 'Success' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : tx.status === 'Fraud' 
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse' 
                          : 'bg-slate-850 text-slate-400 border-slate-800'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        tx.status === 'Success' ? 'bg-emerald-400' : tx.status === 'Fraud' ? 'bg-rose-400' : 'bg-slate-400'
                      }`}></span>
                      {tx.status === 'Success' ? 'موفقیت‌آمیز' : tx.status === 'Fraud' ? 'مسدود شده (تقلب)' : 'تراکنش شکست خورده'}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-slate-500 font-sans">
                    هیچ تراکنشی متناسب با فیلتر و جستجوی شما یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
