import React, { useState } from 'react';
import { 
  Settings, 
  CreditCard, 
  ShieldCheck, 
  ShieldAlert, 
  Trash2, 
  Plus, 
  AlertTriangle,
  ToggleLeft,
  ToggleRight,
  DollarSign,
  Activity,
  UserCheck,
  RefreshCw,
  HelpCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { SystemConfig, CompanyCard, AuditLog } from '../types';

interface SystemSettingsProps {
  config: SystemConfig;
  cards: CompanyCard[];
  auditLogs: AuditLog[];
  onUpdateConfig: (updated: Partial<SystemConfig>) => Promise<void>;
  onCreateCard: (cardData: any) => Promise<void>;
  onToggleCardStatus: (cardId: string, status: 'Active' | 'Backup' | 'Inactive') => Promise<void>;
  onDeleteCard: (cardId: string) => Promise<void>;
}

export default function SystemSettings({
  config,
  cards,
  auditLogs,
  onUpdateConfig,
  onCreateCard,
  onToggleCardStatus,
  onDeleteCard
}: SystemSettingsProps) {
  // Config states for editing
  const [maxLimit, setMaxLimit] = useState(config.maxSingleTxLimit);
  const [rateLimit, setRateLimit] = useState(config.dailyRateLimit);
  const [antiFraud, setAntiFraud] = useState(config.antiFraudEnabled);
  const [autoSuspend, setAutoSuspend] = useState(config.autoSuspendEnabled);
  const [webhooks, setWebhooks] = useState(config.webhookRetries);
  const [updating, setUpdating] = useState(false);

  // New Card Form state
  const [showAddCard, setShowAddCard] = useState(false);
  const [bankName, setBankName] = useState('بانک سامان');
  const [holderName, setHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv2, setCvv2] = useState('');
  const [theme, setTheme] = useState<'blue' | 'gold' | 'emerald' | 'purple' | 'rose'>('blue');
  const [cardSubmitting, setCardSubmitting] = useState(false);

  // Card details visibility toggle
  const [showCardNumbers, setShowCardNumbers] = useState<Record<string, boolean>>({});

  // Cyber Defense Simulator active states
  const [drillActive, setDrillActive] = useState(false);
  const [drillLog, setDrillLog] = useState<string[]>([]);
  const [drillType, setDrillType] = useState<'ddos' | 'sqli' | 'bruteforce'>('ddos');

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    await onUpdateConfig({
      maxSingleTxLimit: Number(maxLimit),
      dailyRateLimit: Number(rateLimit),
      antiFraudEnabled: antiFraud,
      autoSuspendEnabled: autoSuspend,
      webhookRetries: Number(webhooks)
    });
    setUpdating(false);
    alert('تنظیمات امنیتی و سیاست‌گذاری درگاه با موفقیت در هسته لایه ۷ ذخیره شد.');
  };

  const handleAddCardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holderName || !cardNumber || !expiry || !cvv2) {
      alert('لطفا تمام فیلدهای کارت بانکی را پر کنید.');
      return;
    }
    setCardSubmitting(true);
    await onCreateCard({
      bankName,
      cardholderName: holderName,
      cardNumber,
      expiryDate: expiry,
      cvv2,
      colorTheme: theme
    });
    setCardSubmitting(false);
    setShowAddCard(false);
    setHolderName('');
    setCardNumber('');
    setExpiry('');
    setCvv2('');
    alert('کارت بانکی جدید شرکت با موفقیت به سیستم خزانه متصل شد.');
  };

  const toggleCardVisibility = (id: string) => {
    setShowCardNumbers(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Run a real-time Cybersecurity Drill! (Dynamic interaction!)
  const triggerCyberDrill = () => {
    setDrillActive(true);
    setDrillLog(['[INFO] آغاز مانور شبیه‌سازی پدافند غیرعامل آرتاپی...']);
    
    let steps: string[] = [];
    if (drillType === 'ddos') {
      steps = [
        '[ATTACK] شناسایی ترافیک غیرمتعارف سیل‌آسا (DDoS Flood) با نرخ ۱۵۰۰۰ تراکنش در ثانیه',
        '[FIREWALL] سنسورهای لبه شبکه وارد حالت پیش‌هشدار شدند.',
        '[AI] تحلیل مدل هوشمند فایروال آرتاپی آغاز شد.',
        '[BLOCK] انسداد خودکار ۱۲۰ آدرس آی‌پی بات‌نت در خارج از کشور کشور صادر گردید.',
        '[SUCCESS] ترافیک شبکه پایدار شد. پایداری درگاه: ۱۰۰٪ | خطر برطرف گردید.'
      ];
    } else if (drillType === 'sqli') {
      steps = [
        '[ATTACK] شناسایی تزریق کدهای مخرب SQL (SQLi) بر روی ماژول تسویه‌حساب',
        '[SECURITY] رهگیری تلاش غیرمجاز برای فرار از احراز هویت کارمندان',
        '[SHIELD] فیلتر پیشرفته وب‌آی‌پی (WAF) کدهای مخرب را به کلی خنثی کرد.',
        '[ALERT] آی‌پی مهاجم به مدت ۴۸ ساعت در لیست سیاه فایروال قرار گرفت.',
        '[SUCCESS] پایگاه داده کاملاً محافظت شده است. هیچ نشتی رخ نداد.'
      ];
    } else {
      steps = [
        '[ATTACK] تلاش مکرر (Brute Force) برای ورود به حساب مدیریت کل با کاربری ادمین',
        '[MONITOR] شناسایی تلاش ورود ناموفق ۵ بار متوالی از رنج آی‌پی ۴۶.۳۲.۱۱۰.*',
        '[IPS] قفل حفاظتی حساب ادمین فعال شد و درخواست دو مرحله‌ای اجباری گردید.',
        '[SMS] پیامک هشدار برای مدیر کل سیستم ارسال گردید.',
        '[SUCCESS] تلاش‌های دسترسی غیرمجاز خنثی و تایید هویت سه‌مرحله‌ای برقرار شد.'
      ];
    }

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setDrillLog(prev => [...prev, step]);
        if (idx === steps.length - 1) {
          setDrillActive(false);
        }
      }, (idx + 1) * 1200);
    });
  };

  const getThemeClass = (color: string, status: string) => {
    const base = "relative overflow-hidden rounded-2xl p-5 text-white h-44 shadow-2xl transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between ";
    let themeBg = "";
    if (color === 'blue') themeBg = "bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 border border-blue-600/30";
    else if (color === 'gold') themeBg = "bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 border border-amber-500/30";
    else if (color === 'emerald') themeBg = "bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-950 border border-emerald-600/30";
    else if (color === 'purple') themeBg = "bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-950 border border-purple-600/30";
    else themeBg = "bg-gradient-to-br from-rose-700 via-rose-800 to-red-950 border border-rose-600/30";

    const opacity = status === 'Inactive' ? ' opacity-50 grayscale-[40%]' : '';
    return base + themeBg + opacity;
  };

  return (
    <div id="system-settings-section" className="flex flex-col gap-6 text-right" dir="rtl">
      {/* Title block */}
      <div className="flex items-center gap-3 bg-slate-900/40 border border-slate-800/60 rounded-3xl p-4 shadow-lg backdrop-blur-sm">
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-2xl text-emerald-400">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm font-black text-white">تنظیمات سیستم و مدیریت حساب‌های خزانه</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            پیکربندی هوش مصنوعی ضدتقلب، تعیین سقف‌های تراکنش بانکی، اتصال کارت‌های بانکی شرکت و اجرای مانورهای امنیتی زنده
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 Columns: Settings Form & Security Simulator */}
        <div className="xl:col-span-2 flex flex-col gap-6">
          
          {/* Form Panel */}
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-900/60">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-black text-slate-200">تنظیمات فایروال و کنترل ریسک هسته پایا</h3>
            </div>

            <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 font-black">حداکثر سقف هر تراکنش تک‌مرحله‌ای (ریال)</label>
                <div className="relative">
                  <input 
                    type="number"
                    value={maxLimit}
                    onChange={e => setMaxLimit(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800/60 px-3 py-2.5 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500/50 font-mono pl-10 text-left"
                    required
                  />
                  <span className="absolute left-3 top-2.5 text-[9px] text-slate-500 font-bold">IRR</span>
                </div>
                <span className="text-[9px] text-slate-500">مبالغ بیش از این سقف به صورت خودکار توسط فایروال مسدود می‌شوند.</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 font-black">محدودیت تعداد تراکنش روزانه برای هر آی‌پی (IP Rate Limit)</label>
                <input 
                  type="number"
                  value={rateLimit}
                  onChange={e => setRateLimit(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800/60 px-3 py-2.5 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500/50 font-mono text-left"
                  required
                />
                <span className="text-[9px] text-slate-500">تعداد مجاز فرخوانی درگاه توسط یک آدرس آی‌پی در ۲۴ ساعت.</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 font-black">تعداد مجاز تکرار تلاش وب‌هوک (Webhook Retries)</label>
                <select 
                  value={webhooks}
                  onChange={e => setWebhooks(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800/60 px-3 py-2.5 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                >
                  <option value={1}>۱ بار تلاش</option>
                  <option value={3}>۳ بار تلاش (استاندارد)</option>
                  <option value={5}>۵ بار تلاش (پایداری حداکثر)</option>
                  <option value={10}>۱۰ بار تلاش (بحرانی)</option>
                </select>
                <span className="text-[9px] text-slate-500">دفعات ارسال مجدد وب‌هوک تاییدیه تراکنش در صورت عدم پاسخ به موقع پذیرنده.</span>
              </div>

              <div className="flex flex-col gap-3 justify-center">
                <div className="flex justify-between items-center bg-slate-950/60 border border-slate-900 rounded-xl p-3">
                  <div className="flex flex-col text-right">
                    <span className="text-[10px] font-black text-slate-300">پایش هوشمند و پیشرفته تقلب (Gemini AI Audit)</span>
                    <span className="text-[9px] text-slate-500">تحلیل رفتاری تراکنش‌ها بر اساس الگوهای فیشینگ</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setAntiFraud(!antiFraud)}
                    className="text-emerald-400 focus:outline-none"
                  >
                    {antiFraud ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3 justify-center">
                <div className="flex justify-between items-center bg-slate-950/60 border border-slate-900 rounded-xl p-3">
                  <div className="flex flex-col text-right">
                    <span className="text-[10px] font-black text-slate-300">سیاست تعلیق خودکار پرسنل خاطی (Anti-Tamper Ban)</span>
                    <span className="text-[9px] text-slate-500">مسدودسازی فوری کارمندان در صورت شبیه‌سازی دستکاری اطلاعات</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setAutoSuspend(!autoSuspend)}
                    className="text-emerald-400 focus:outline-none"
                  >
                    {autoSuspend ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-slate-600" />}
                  </button>
                </div>
              </div>

              <div className="col-span-1 md:col-span-2 flex justify-end mt-2">
                <button 
                  type="submit"
                  disabled={updating}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-slate-950 font-black text-xs px-6 py-2.5 rounded-xl transition cursor-pointer shadow-lg shadow-emerald-950/20"
                >
                  {updating ? 'در حال به روز رسانی هسته...' : 'ذخیره و پیاده‌سازی فوری تنظیمات'}
                </button>
              </div>
            </form>
          </div>

          {/* Interactive Cybersecurity Drill Sandbox (Extra beautiful visual feature!) */}
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-900/60">
              <ShieldAlert className="w-4 h-4 text-amber-500 animate-pulse" />
              <h3 className="text-xs font-black text-slate-200">شبیه‌ساز و مرکز فرماندهی رزمایش پدافند سایبری</h3>
            </div>
            
            <p className="text-[10px] text-slate-400 leading-relaxed">
              برای سنجش پایداری درگاه پرداخت آرتاپی و تست زنده ماژول ضد هک فایروال لایه ۷، می‌توانید یکی از سناریوهای حمله سایبری زیر را شبیه‌سازی کنید و واکنش فایروال هوشمند را به صورت زنده رصد نمایید.
            </p>

            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setDrillType('ddos')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition cursor-pointer border ${
                  drillType === 'ddos' 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' 
                    : 'bg-slate-950 border-slate-900 text-slate-400 hover:bg-slate-900'
                }`}
              >
                شبیه‌سازی حمله DDoS سیل‌آسا
              </button>
              <button 
                onClick={() => setDrillType('sqli')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition cursor-pointer border ${
                  drillType === 'sqli' 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' 
                    : 'bg-slate-950 border-slate-900 text-slate-400 hover:bg-slate-900'
                }`}
              >
                حمله تزریق اس‌کیوال (SQL Injection)
              </button>
              <button 
                onClick={() => setDrillType('bruteforce')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition cursor-pointer border ${
                  drillType === 'bruteforce' 
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' 
                    : 'bg-slate-950 border-slate-900 text-slate-400 hover:bg-slate-900'
                }`}
              >
                تلاش نفوذ Brute Force به پنل ادمین
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1 bg-slate-950/60 border border-slate-900/60 p-4 rounded-xl flex flex-col justify-center items-center text-center">
                <span className="text-[10px] text-slate-500 font-bold mb-1">سیستم IPS/WAF</span>
                <span className={`text-xs font-black ${drillActive ? 'text-amber-500 animate-pulse' : 'text-emerald-500'}`}>
                  {drillActive ? '⚠️ رزمایش زنده فعال است' : '🟢 مانیتورینگ امن و پایداری لایه ۷'}
                </span>
                <button
                  onClick={triggerCyberDrill}
                  disabled={drillActive}
                  className="mt-4 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 text-slate-950 font-black text-[10px] px-4 py-2 rounded-lg transition w-full cursor-pointer"
                >
                  {drillActive ? 'درحال مهار مخاصمه...' : 'شروع مانور پدافندی زنده'}
                </button>
              </div>

              <div className="md:col-span-2 bg-slate-950 p-3.5 rounded-xl border border-slate-900 h-32 flex flex-col gap-1 overflow-y-auto font-mono text-[9px] text-right" dir="ltr">
                {drillLog.map((log, idx) => {
                  let color = "text-slate-400";
                  if (log.startsWith('[ATTACK]')) color = "text-rose-400 font-bold";
                  else if (log.startsWith('[FIREWALL]') || log.startsWith('[SECURITY]') || log.startsWith('[IPS]')) color = "text-amber-400 font-bold";
                  else if (log.startsWith('[BLOCK]')) color = "text-yellow-300 font-bold";
                  else if (log.startsWith('[SUCCESS]')) color = "text-emerald-400 font-black";
                  
                  return (
                    <div key={idx} className={`${color} leading-relaxed`}>
                      {log}
                    </div>
                  );
                })}
                {drillLog.length === 0 && (
                  <span className="text-slate-600 italic block text-center w-full mt-8 select-none">منتظر شروع مانور پدافند غیرعامل...</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Company Cards */}
        <div className="flex flex-col gap-6">
          
          {/* Card Management Panel */}
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900/60">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-black text-slate-200">کارت‌های بانکی تسویه شرکت</h3>
              </div>
              <button 
                onClick={() => setShowAddCard(!showAddCard)}
                className="bg-slate-950 border border-slate-850 p-1.5 rounded-xl text-emerald-400 hover:bg-slate-900 transition"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {showAddCard ? (
              /* Add Card Form */
              <form onSubmit={handleAddCardSubmit} className="bg-slate-950/60 border border-slate-900 rounded-xl p-3.5 flex flex-col gap-3">
                <span className="text-[10px] font-black text-slate-400 block pb-1 border-b border-slate-900">افزودن کارت تسویه حساب خزانه داری</span>
                
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-slate-500 font-black">انتخاب بانک صادرکننده</label>
                  <select 
                    value={bankName}
                    onChange={e => setBankName(e.target.value)}
                    className="bg-slate-950 border border-slate-800/60 px-2.5 py-1.5 rounded-lg text-xs text-slate-200"
                  >
                    <option value="بانک سامان">بانک سامان</option>
                    <option value="بانک پاسارگاد">بانک پاسارگاد</option>
                    <option value="بانک ملت">بانک ملت</option>
                    <option value="بانک ملی ایران">بانک ملی ایران</option>
                    <option value="بانک پارسیان">بانک پارسیان</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-slate-500 font-black">نام دارنده حساب</label>
                  <input 
                    type="text"
                    value={holderName}
                    onChange={e => setHolderName(e.target.value)}
                    placeholder="مثال: علیرضا حسینی"
                    required
                    className="bg-slate-950 border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-200"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-slate-500 font-black">شماره ۱۶ رقمی کارت بانکی</label>
                  <input 
                    type="text"
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                    placeholder="۶۲۱۹-xxxx-xxxx-xxxx"
                    required
                    className="bg-slate-950 border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-200 text-left font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-500 font-black">تاریخ انقضا</label>
                    <input 
                      type="text"
                      value={expiry}
                      onChange={e => setExpiry(e.target.value)}
                      placeholder="۰۵ / ۲۹"
                      required
                      className="bg-slate-950 border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-200 text-center font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-500 font-black">کد امنیتی CVV2</label>
                    <input 
                      type="text"
                      value={cvv2}
                      onChange={e => setCvv2(e.target.value)}
                      placeholder="۴۱۲"
                      required
                      className="bg-slate-950 border border-slate-800 px-2.5 py-1.5 rounded-lg text-xs text-slate-200 text-center font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-slate-500 font-black">پوسته رنگی کارت بانکی</label>
                  <div className="flex gap-1.5 justify-around mt-1">
                    {['blue', 'gold', 'emerald', 'purple', 'rose'].map(c => (
                      <button 
                        key={c}
                        type="button"
                        onClick={() => setTheme(c as any)}
                        className={`w-6 h-6 rounded-full border-2 transition ${
                          theme === c ? 'border-white scale-110 shadow-lg' : 'border-slate-800'
                        } ${
                          c === 'blue' ? 'bg-blue-600' : c === 'gold' ? 'bg-amber-500' : c === 'emerald' ? 'bg-emerald-600' : c === 'purple' ? 'bg-purple-600' : 'bg-rose-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 mt-2">
                  <button 
                    type="submit"
                    disabled={cardSubmitting}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-slate-950 font-black text-[10px] py-1.5 rounded-lg transition"
                  >
                    اتصال کارت
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowAddCard(false)}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-400 font-black text-[10px] py-1.5 rounded-lg transition"
                  >
                    انصراف
                  </button>
                </div>
              </form>
            ) : (
              /* Credit Cards Stack */
              <div className="flex flex-col gap-4">
                {cards.map(card => {
                  const visible = showCardNumbers[card.id];
                  return (
                    <div key={card.id} className="flex flex-col gap-2 bg-slate-950/40 p-2.5 rounded-2xl border border-slate-900">
                      {/* Bank Card Component */}
                      <div className={getThemeClass(card.colorTheme, card.status)}>
                        {/* Chip & Bank Name */}
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black drop-shadow-md">{card.bankName}</span>
                          {/* Holographic Chip */}
                          <div className="w-8 h-6 bg-gradient-to-r from-slate-200 via-yellow-200 to-slate-300 rounded-md opacity-80 flex flex-col justify-around p-1 shadow-inner">
                            <div className="h-[1px] bg-slate-400 w-full" />
                            <div className="h-[1px] bg-slate-400 w-full" />
                            <div className="h-[1px] bg-slate-400 w-full" />
                          </div>
                        </div>

                        {/* Card Number */}
                        <div className="text-center my-2 select-all font-mono text-base font-bold tracking-widest drop-shadow-lg">
                          {visible ? card.cardNumber : `••••  ••••  ••••  ${card.cardNumber.slice(-4)}`}
                        </div>

                        {/* Cardholder name, Exp, CVV2 */}
                        <div className="flex justify-between items-end">
                          <div className="flex flex-col text-right">
                            <span className="text-[8px] text-slate-300 font-bold">دارنده کارت:</span>
                            <span className="text-[10px] font-black truncate max-w-[140px]">{card.cardholderName}</span>
                          </div>

                          <div className="flex gap-3 text-center">
                            <div className="flex flex-col">
                              <span className="text-[7px] text-slate-300 font-bold">انقضا:</span>
                              <span className="text-[9.5px] font-mono font-bold">{card.expiryDate}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-[7px] text-slate-300 font-bold">CVV2:</span>
                              <span className="text-[9.5px] font-mono font-bold">{card.cvv2}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card Operations */}
                      <div className="flex justify-between items-center px-1">
                        <div className="flex gap-1">
                          <button 
                            onClick={() => toggleCardVisibility(card.id)}
                            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition"
                            title={visible ? "پنهان کردن شماره کارت" : "نمایش شماره کارت"}
                          >
                            {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          
                          {card.id !== 'CARD-01' && (
                            <button 
                              onClick={() => {
                                if (window.confirm('آیا مطمئن هستید که می‌خواهید این کارت را از سیستم حذف کنید؟')) {
                                  onDeleteCard(card.id);
                                }
                              }}
                              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-rose-500 hover:bg-rose-950/15 transition"
                              title="حذف کارت بانکی"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[9.5px] text-slate-400 font-black">وضعیت:</span>
                          <select 
                            value={card.status}
                            onChange={e => onToggleCardStatus(card.id, e.target.value as any)}
                            className={`text-[9.5px] font-black px-1.5 py-0.5 rounded-lg border focus:outline-none ${
                              card.status === 'Active' 
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' 
                                : card.status === 'Backup' 
                                ? 'bg-purple-500/15 text-purple-400 border-purple-500/20' 
                                : 'bg-slate-900 text-slate-500 border-slate-800'
                            }`}
                          >
                            <option value="Active">حساب اصلی خزانه</option>
                            <option value="Backup">حساب زاپاس</option>
                            <option value="Inactive">غیرفعال / بایگانی</option>
                          </select>
                        </div>
                      </div>

                      {/* Financial Balance */}
                      <div className="mt-1 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-900/60 flex justify-between items-center">
                        <span className="text-[9px] text-slate-500 font-bold">موجودی صندوق کارت:</span>
                        <span className="text-[10.5px] font-mono font-black text-emerald-400">
                          {card.balance.toLocaleString('fa-IR')} <span className="text-[9px] font-bold">تومان</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
