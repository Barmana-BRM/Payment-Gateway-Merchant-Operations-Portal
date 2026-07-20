import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  ArrowDownLeft, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  Code, 
  CreditCard, 
  Database, 
  FileText, 
  Globe, 
  HelpCircle, 
  Key, 
  LayoutDashboard, 
  LifeBuoy, 
  Lock, 
  RefreshCw, 
  Search, 
  Send, 
  ShieldAlert, 
  Smartphone, 
  Terminal, 
  TrendingUp, 
  User, 
  Users, 
  Zap,
  ShieldCheck,
  Sparkles,
  Copy,
  Check,
  ArrowRight,
  Info,
  Calendar,
  Layers,
  Cpu
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

// Types
import { Transaction, Merchant, Settlement, Ticket, AuditLog, Employee, SystemAlert, ChatMessage, SystemConfig, CompanyCard, ReconciliationRecord } from './types';

// Custom Polished Modular Components
import VirtualCreditCard from './components/VirtualCreditCard';
import AiCyberScanner from './components/AiCyberScanner';
import FinancialReceipt from './components/FinancialReceipt';
import TransactionLedger from './components/TransactionLedger';
import SupportChat from './components/SupportChat';
import EmployeeManager from './components/EmployeeManager';
import GeminiCopilot from './components/GeminiCopilot';
import SystemSettings from './components/SystemSettings';
import TransactionReconciliation from './components/TransactionReconciliation';

export default function App() {
  // Navigation & Selected Merchant
  const [activeTab, setActiveTab] = useState<'dashboard' | 'playground' | 'transactions' | 'settlement' | 'ai-fraud' | 'support' | 'employees' | 'reconciliation' | 'settings'>('dashboard');
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>('mer_01');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [txFilter, setTxFilter] = useState<'All' | 'Success' | 'Failed' | 'Fraud'>('All');
  
  // Data State loaded from Backend API
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [systemAlerts, setSystemAlerts] = useState<SystemAlert[]>([]);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    maxSingleTxLimit: 50000000,
    dailyRateLimit: 150,
    antiFraudEnabled: true,
    autoSuspendEnabled: true,
    webhookRetries: 3,
    companyTargetCardId: 'CARD-01'
  });
  const [companyCards, setCompanyCards] = useState<CompanyCard[]>([]);
  const [reconciliationRecords, setReconciliationRecords] = useState<ReconciliationRecord[]>([]);
  
  // Loading & Action states
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Form States - Playground payment simulator
  const [playAmount, setPlayAmount] = useState<string>('1500000');
  const [playGateway, setPlayGateway] = useState<string>('Saman Bank');
  const [playEmail, setPlayEmail] = useState<string>('buyer_dev@gamil.com');
  const [playCard, setPlayCard] = useState<string>('6037-9912-8843-1256');
  const [playIp, setPlayIp] = useState<string>('185.120.34.91');
  const [playLocation, setPlayLocation] = useState<string>('Tehran, Iran');
  const [playDescription, setPlayDescription] = useState<string>('Invoice #98223 Billing');
  const [playgroundResult, setPlaygroundResult] = useState<any | null>(null);
  const [playLoading, setPlayLoading] = useState<boolean>(false);

  // Form States - Manual AI Fraud Auditor
  const [fraudAmount, setFraudAmount] = useState<string>('45000000');
  const [fraudLocation, setFraudLocation] = useState<string>('Frankfurt, Germany (Proxy)');
  const [fraudIp, setFraudIp] = useState<string>('45.132.222.19');
  const [fraudFrequency, setFraudFrequency] = useState<string>('8');
  const [fraudEmail, setFraudEmail] = useState<string>('anonymous_burner@temp-mail.com');
  const [fraudGateway, setFraudGateway] = useState<string>('Mellat Bank');
  const [fraudAnalysisResult, setFraudAnalysisResult] = useState<any | null>(null);
  const [fraudLoading, setFraudLoading] = useState<boolean>(false);

  // Form States - Support Ticket Creator
  const [ticketSubject, setTicketSubject] = useState<string>('X-Arta-Signature fails on production server');
  const [ticketMessage, setTicketMessage] = useState<string>('Hi support, we integrated the node webhook validation but the signature HMAC hashes keep mismatching on payload strings. Are we using raw req.body correctly?');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [ticketReplyMessage, setTicketReplyMessage] = useState<string>('');
  const [ticketSubmitting, setTicketSubmitting] = useState<boolean>(false);

  // Form States - Webhook URL config update
  const [webhookUrlInput, setWebhookUrlInput] = useState<string>('');
  const [updatingWebhook, setUpdatingWebhook] = useState<boolean>(false);

  // Form States - New Settlement Request
  const [settlementBankInput, setSettlementBankInput] = useState<string>('');
  const [settlementSubmitting, setSettlementSubmitting] = useState<boolean>(false);

  // Fetch full state from backend
  const fetchState = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setRefreshing(true);
    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = await res.json();
        setMerchants(data.merchants);
        setTransactions(data.transactions);
        setSettlements(data.settlements);
        setTickets(data.tickets);
        setAuditLogs(data.auditLogs);
        setEmployees(data.employees || []);
        setSystemAlerts(data.systemAlerts || []);
        if (data.systemConfig) setSystemConfig(data.systemConfig);
        if (data.companyCards) setCompanyCards(data.companyCards);
        if (data.reconciliationRecords) setReconciliationRecords(data.reconciliationRecords);
        
        // Populate initial Webhook configuration based on active merchant
        const currentMerch = data.merchants.find((m: Merchant) => m.id === selectedMerchantId);
        if (currentMerch) {
          setWebhookUrlInput(currentMerch.webhookUrl);
        }
      }
    } catch (e) {
      console.error('Error fetching state:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  // Update webhook URL input when changing active merchant
  useEffect(() => {
    const activeMerchantObj = merchants.find(m => m.id === selectedMerchantId);
    if (activeMerchantObj) {
      setWebhookUrlInput(activeMerchantObj.webhookUrl);
    }
  }, [selectedMerchantId, merchants]);

  const activeMerchantObj = merchants.find(m => m.id === selectedMerchantId) || merchants[0];

  // Action - Reset DB state
  const handleResetDB = async () => {
    if (!window.confirm('آیا مطمئن هستید که می‌خواهید کل داده‌های دیتابیس شبیه‌سازی را بازنشانی کنید؟')) {
      return;
    }
    try {
      setRefreshing(true);
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        await fetchState();
        setPlaygroundResult(null);
        setFraudAnalysisResult(null);
        alert('پایگاه داده با موفقیت به مقادیر اولیه بازنشانی شد.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  // Copy click animation helper
  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Action - Simulate API payment request
  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMerchantObj) return;
    setPlayLoading(true);
    try {
      const res = await fetch('/api/pay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeMerchantObj.apiKey}`
        },
        body: JSON.stringify({
          amount: Number(playAmount),
          gateway: playGateway,
          customerEmail: playEmail,
          description: playDescription,
          cardMask: playCard,
          ipAddress: playIp,
          location: playLocation,
        })
      });
      const data = await res.json();
      setPlaygroundResult(data);
      await fetchState();
    } catch (e) {
      console.error(e);
      alert('ارتباط با سرور برقرار نشد.');
    } finally {
      setPlayLoading(false);
    }
  };

  // Action - Update merchant settings (Webhook)
  const handleUpdateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMerchantObj) return;
    setUpdatingWebhook(true);
    try {
      const res = await fetch('/api/merchant/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeMerchantObj.id,
          webhookUrl: webhookUrlInput,
        })
      });
      if (res.ok) {
        await fetchState();
        alert('تنظیمات درگاه با موفقیت بروزرسانی شد.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingWebhook(false);
    }
  };

  // Action - Request immediate settlement
  const handleRequestSettlement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMerchantObj) return;
    if (activeMerchantObj.balance <= 0) {
      alert('موجودی قابل تسویه حساب شما در حال حاضر ۰ ریال است.');
      return;
    }
    setSettlementSubmitting(true);
    try {
      const res = await fetch('/api/settlement/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: activeMerchantObj.id,
          bankAccount: settlementBankInput || 'IR820120000000001092837461',
        })
      });
      if (res.ok) {
        await fetchState();
        setSettlementBankInput('');
        alert('تسویه حساب درگاه به حساب پایا با موفقیت انجام و واریز شد.');
      } else {
        const err = await res.json();
        alert(err.message || 'خطا در ثبت درخواست تسویه.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSettlementSubmitting(false);
    }
  };

  // Action - Create a new Employee under General Manager
  const handleCreateEmployee = async (name: string, email: string, role: string, department: string) => {
    try {
      const res = await fetch('/api/employees/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, role, department })
      });
      if (res.ok) {
        await fetchState();
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  // Action - Toggle Employee Suspension Status
  const handleToggleEmployeeStatus = async (employeeId: string, currentStatus: 'Active' | 'Suspended') => {
    const newStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      const res = await fetch('/api/employees/suspend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, status: newStatus })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Action - Simulate Employee Tampering/Fraud attempt (triggers warnings + instant suspension)
  const handleSimulateEmployeeTampering = async (employeeId: string, actionType: string) => {
    try {
      const res = await fetch('/api/employees/tamper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, actionType })
      });
      if (res.ok) {
        const data = await res.json();
        await fetchState();
        alert(`🚨 سیستم هوشمند اخطار و تعلیق فعال شد!\n\n${data.message}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Action - Update system configuration
  const handleUpdateConfig = async (updated: Partial<SystemConfig>) => {
    try {
      const res = await fetch('/api/system/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error('Error updating config:', e);
    }
  };

  // Action - Create a company card
  const handleCreateCard = async (cardData: any) => {
    try {
      const res = await fetch('/api/company-cards/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cardData)
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error('Error creating company card:', e);
    }
  };

  // Action - Toggle company card status
  const handleToggleCardStatus = async (cardId: string, status: 'Active' | 'Backup' | 'Inactive') => {
    try {
      const res = await fetch('/api/company-cards/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId, status })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error('Error toggling card status:', e);
    }
  };

  // Action - Delete company card
  const handleDeleteCard = async (cardId: string) => {
    try {
      const res = await fetch('/api/company-cards/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error('Error deleting card:', e);
    }
  };

  // Action - Run auto reconciliation
  const handleRunAutoReconciliation = async () => {
    try {
      const res = await fetch('/api/reconciliation/run', {
        method: 'POST'
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error('Error running auto reconciliation:', e);
    }
  };

  // Action - Manual reconciliation resolution
  const handleManualReconcile = async (recId: string, notes: string) => {
    try {
      const res = await fetch('/api/reconciliation/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recId, notes })
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (e) {
      console.error('Error resolving reconciliation record:', e);
    }
  };

  // Action - AI Assisted manual fraud analysis
  const handleTriggerAIAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setFraudLoading(true);
    try {
      const res = await fetch('/api/fraud-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(fraudAmount),
          location: fraudLocation,
          ipAddress: fraudIp,
          frequency: Number(fraudFrequency),
          customerEmail: fraudEmail,
          gateway: fraudGateway,
        })
      });
      if (res.ok) {
        const data = await res.json();
        setFraudAnalysisResult(data);
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFraudLoading(false);
    }
  };

  // Action - Create New Support Ticket
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMerchantObj) return;
    setTicketSubmitting(true);
    try {
      const res = await fetch('/api/ticket/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantId: activeMerchantObj.id,
          subject: ticketSubject,
          message: ticketMessage,
        })
      });
      if (res.ok) {
        const data = await res.json();
        await fetchState();
        setTicketSubject('');
        setTicketMessage('');
        setSelectedTicketId(data.ticket.id);
        alert('تیکت شما ثبت شد. پاسخ هوش مصنوعی بلافاصله به تیکت پیوست گردید!');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTicketSubmitting(false);
    }
  };

  // Action - Send Reply to Ticket
  const handleSendTicketReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !ticketReplyMessage.trim()) return;
    setTicketSubmitting(true);
    try {
      const res = await fetch('/api/ticket/reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: selectedTicketId,
          sender: 'Merchant',
          message: ticketReplyMessage,
        })
      });
      if (res.ok) {
        setTicketReplyMessage('');
        await fetchState();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setTicketSubmitting(false);
    }
  };

  // Filter lists based on selected merchant
  const merchantTransactions = transactions.filter(t => t.merchantId === selectedMerchantId);
  const merchantSettlements = settlements.filter(s => s.merchantId === selectedMerchantId);
  const merchantTickets = tickets.filter(t => t.merchantId === selectedMerchantId);
  
  // Calculate aggregated stats for selected merchant
  const successTx = merchantTransactions.filter(t => t.status === 'Success');
  const fraudTx = merchantTransactions.filter(t => t.status === 'Fraud');
  
  const totalVolume = successTx.reduce((acc, t) => acc + t.amount, 0);
  const fraudRate = merchantTransactions.length > 0 
    ? ((fraudTx.length / merchantTransactions.length) * 100).toFixed(1) 
    : '0.0';

  // Format currencies beautifully in Persian
  const formatToman = (num: number) => {
    return num.toLocaleString('fa-IR') + ' تومان';
  };

  const formatTomanEn = (num: number) => {
    return num.toLocaleString() + ' Toman';
  };

  // Gateway distributions for charts
  const gatewayStats = React.useMemo(() => {
    const stats: { [key: string]: number } = {};
    merchantTransactions.forEach(t => {
      if (t.status === 'Success') {
        stats[t.gateway] = (stats[t.gateway] || 0) + t.amount;
      }
    });
    return Object.keys(stats).map(name => ({ name, value: stats[name] }));
  }, [merchantTransactions]);

  // Transaction history timeline
  const chartData = React.useMemo(() => {
    return [...merchantTransactions]
      .reverse()
      .map(t => ({
        time: new Date(t.timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        'حجم (تومان)': t.status === 'Success' ? t.amount : 0,
        'امتیاز ریسک': t.riskScore,
      }));
  }, [merchantTransactions]);

  // Status stats data for bar chart in Dashboard
  const statusStatsData = React.useMemo(() => {
    const successCount = merchantTransactions.filter(t => t.status === 'Success').length;
    const fraudCount = merchantTransactions.filter(t => t.status === 'Fraud').length;
    const failedCount = merchantTransactions.filter(t => t.status === 'Failed').length;
    return [
      { name: 'موفقیت‌آمیز', 'تعداد': successCount },
      { name: 'مسدود تقلب', 'تعداد': fraudCount },
      { name: 'ناموفق', 'تعداد': failedCount }
    ];
  }, [merchantTransactions]);

  // AI Fraud multidimensional risk factors for RadarChart
  const radarData = React.useMemo(() => {
    if (!fraudAnalysisResult) return [];
    
    // Base scores on actual inputs or distribute nicely
    const freqFactor = Math.min(Number(fraudFrequency) * 12, 100) || 30;
    const ipFactor = fraudIp.startsWith('45.') || fraudIp.startsWith('185.') ? 95 : 25;
    const emailFactor = fraudEmail.includes('temp-mail') || fraudEmail.includes('burner') ? 90 : 30;
    const amountFactor = Number(fraudAmount) > 40000000 ? 85 : 45;
    const locationFactor = fraudLocation.includes('Frankfurt') || fraudLocation.includes('Germany') || fraudLocation.includes('Proxy') ? 95 : 25;

    return [
      { subject: 'فرکانس درخواست', A: freqFactor, B: 100 },
      { subject: 'اعتبار آدرس IP', A: ipFactor, B: 100 },
      { subject: 'کیفیت ایمیل خریدار', A: emailFactor, B: 100 },
      { subject: 'حجم مبلع فاکتور', A: amountFactor, B: 100 },
      { subject: 'شناسایی VPN/پراکسی', A: locationFactor, B: 100 },
    ];
  }, [fraudAnalysisResult, fraudFrequency, fraudIp, fraudEmail, fraudAmount, fraudLocation]);

  // Settlement history timeline for BarChart
  const settlementChartData = React.useMemo(() => {
    return [...merchantSettlements]
      .reverse()
      .slice(-8) // last 8 settlements
      .map(s => ({
        date: new Date(s.timestamp).toLocaleDateString('fa-IR', { month: 'short', day: 'numeric' }),
        'مبلغ': s.amount,
      }));
  }, [merchantSettlements]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b13] flex flex-col items-center justify-center text-gray-300">
        <div className="relative w-20 h-20 mb-6">
          <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
          <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
        </div>
        <p className="font-sans text-base tracking-wider animate-pulse font-medium">در حال راه‌اندازی سامانه مالی و ممیزی هوشمند آرتاپِی...</p>
        <span className="text-[10px] text-slate-500 mt-2 font-mono">Loading payment intelligence modules...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b13] text-gray-100 flex flex-col font-sans selection:bg-emerald-500/30">
      
      {/* ========================================== */}
      {/* SYSTEM HEADER                              */}
      {/* ========================================== */}
      <header className="border-b border-slate-800/60 bg-[#0a0f1d] sticky top-0 z-50 px-4 py-3.5 shadow-xl backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2.5 rounded-2xl shadow-lg shadow-emerald-950/40 flex items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <Zap className="w-5.5 h-5.5 text-emerald-50 font-bold relative z-10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-white">آرتاپِی</h1>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/20 px-2 py-0.5 rounded-lg font-bold">
                  v4.5 Live Core
                </span>
              </div>
              <p className="text-[10.5px] text-slate-400 mt-0.5">سامانه پیشرفته ضدتقلب کارت به کارت و درگاه‌های مالی شتاب</p>
            </div>
          </div>

          {/* Real-time Status Indicators */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            
            {/* Database Reset Trigger */}
            <button 
              onClick={handleResetDB}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900/80 hover:bg-slate-800 active:scale-95 text-slate-300 rounded-xl border border-slate-800 hover:border-slate-700 transition duration-200 cursor-pointer text-[11px]"
              title="Reset Simulated Database State"
            >
              <Database className="w-3.5 h-3.5 text-blue-400" />
              <span>بازنشانی کل داده‌ها (Reset DB)</span>
            </button>

            {/* Live Clock */}
            <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-950 rounded-xl border border-slate-900 text-slate-400 font-mono text-[11px]">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>UTC {new Date().toISOString().substring(11, 16)}</span>
            </div>

            {/* Server Online Status */}
            <div className="flex items-center gap-2 px-3 py-2 bg-emerald-950/30 text-emerald-400 rounded-xl border border-emerald-900/40 font-bold text-[11px]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>درگاه فعال</span>
            </div>
          </div>

        </div>
      </header>

      {/* ========================================== */}
      {/* MERCHANT SELECTION BANNER                 */}
      {/* ========================================== */}
      <section className="bg-slate-950 border-b border-slate-900 py-3.5 px-4 shadow-inner">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-emerald-400" />
            <label className="text-xs font-black text-slate-300 uppercase tracking-wide">پذیرنده فعال (Merchant Portal):</label>
            <div className="relative">
              <select 
                value={selectedMerchantId}
                onChange={(e) => setSelectedMerchantId(e.target.value)}
                className="bg-slate-900 text-white border border-slate-800 rounded-xl px-4 py-2 pr-9 text-xs font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none cursor-pointer appearance-none transition-all duration-200"
              >
                {merchants.map((merchant) => (
                  <option key={merchant.id} value={merchant.id}>
                    {merchant.name} ({merchant.id}) — {merchant.status === 'Active' ? 'فعال' : 'در انتظار تایید'}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 text-[10px]">▼</div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-slate-500 text-[11px]">شناسه مالی:</span>
            <span className="bg-slate-900 text-emerald-400 px-2.5 py-1 rounded-lg font-mono border border-slate-800 text-[11px] font-semibold">{activeMerchantObj?.id}</span>
            <span className="text-slate-500 text-[11px]">وضعیت هویت KYC:</span>
            <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] flex items-center gap-1 border ${
              activeMerchantObj?.status === 'Active' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}>
              <ShieldCheck className="w-3 h-3" />
              {activeMerchantObj?.status === 'Active' ? 'احراز هویت شده (Approved)' : 'در انتظار بررسی'}
            </span>
          </div>
        </div>
      </section>

      {/* ========================================== */}
      {/* MAIN LAYOUT BODY                           */}
      {/* ========================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-6">
        
        {/* SIDE BAR NAVIGATION */}
        <nav className="w-full lg:w-64 shrink-0 flex flex-col gap-1.5">
          <p className="text-[10px] font-black text-slate-500 tracking-wider uppercase px-3 mb-2">منوی مدیریت سیستم</p>
          
          {/* Menu Item 1: Dashboard */}
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === 'dashboard' 
                ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40 font-black' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4" />
              <div className="flex flex-col text-right">
                <span>داشبورد مالی و تراکنش‌ها</span>
                <span className={`text-[9px] ${activeTab === 'dashboard' ? 'text-slate-900/80' : 'text-slate-500'}`}>بررسی درآمد و تراکنش‌های زنده</span>
              </div>
            </div>
            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-md ${activeTab === 'dashboard' ? 'bg-slate-950/20 text-slate-900' : 'bg-slate-950 text-slate-400'}`}>Live</span>
          </button>

          {/* Menu Item 2: Simulator */}
          <button 
            onClick={() => setActiveTab('playground')}
            className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === 'playground' 
                ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40 font-black' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Code className="w-4 h-4" />
              <div className="flex flex-col text-right">
                <span>شبیه‌ساز درگاه پرداخت</span>
                <span className={`text-[9px] ${activeTab === 'playground' ? 'text-slate-900/80' : 'text-slate-500'}`}>شبیه‌سازی امن سناریوهای شتاب</span>
              </div>
            </div>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${activeTab === 'playground' ? 'bg-slate-950/20 text-slate-900' : 'bg-amber-500/20 text-amber-400'}`}>Sandbox</span>
          </button>

          {/* Menu Item 3: Ledger */}
          <button 
            onClick={() => setActiveTab('transactions')}
            className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === 'transactions' 
                ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40 font-black' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4" />
              <div className="flex flex-col text-right">
                <span>ریز تراکنش‌ها و ریسک</span>
                <span className={`text-[9px] ${activeTab === 'transactions' ? 'text-slate-900/80' : 'text-slate-500'}`}>بررسی ردیابی‌ها و امتیاز ریسک</span>
              </div>
            </div>
            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-md ${activeTab === 'transactions' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-900 text-slate-300'}`}>
              {merchantTransactions.length}
            </span>
          </button>

          {/* Menu Item 4: Settlements */}
          <button 
            onClick={() => setActiveTab('settlement')}
            className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === 'settlement' 
                ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40 font-black' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CreditCard className="w-4 h-4" />
              <div className="flex flex-col text-right">
                <span>تسویه حساب پایا و شبا</span>
                <span className={`text-[9px] ${activeTab === 'settlement' ? 'text-slate-900/80' : 'text-slate-500'}`}>انتقال آنی اعتبار به حساب بانکی</span>
              </div>
            </div>
            {activeMerchantObj?.balance > 0 && (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            )}
          </button>

          {/* Menu Item 5: AI Anti-Fraud */}
          <button 
            onClick={() => setActiveTab('ai-fraud')}
            className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === 'ai-fraud' 
                ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40 font-black' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className={`w-4 h-4 ${activeTab === 'ai-fraud' ? 'text-slate-950' : 'text-emerald-400'}`} />
              <div className="flex flex-col text-right">
                <span>ممیزی و کشف تقلب هوشمند</span>
                <span className={`text-[9px] ${activeTab === 'ai-fraud' ? 'text-slate-900/80' : 'text-slate-500'}`}>تحلیل رفتار و پروکسی با Gemini</span>
              </div>
            </div>
            <span className="text-[8px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded-lg scale-90">Gemini</span>
          </button>

          {/* Menu Item 6: Help/Support */}
          <button 
            onClick={() => setActiveTab('support')}
            className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === 'support' 
                ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40 font-black' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <LifeBuoy className="w-4 h-4" />
              <div className="flex flex-col text-right">
                <span>پشتیبانی و همکار هوش مصنوعی</span>
                <span className={`text-[9px] ${activeTab === 'support' ? 'text-slate-900/80' : 'text-slate-500'}`}>رفع مشکلات فنی و کدهای نمونه</span>
              </div>
            </div>
            {merchantTickets.some(t => t.status === 'Open') && (
              <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-1.5 py-0.5 rounded-full">!</span>
            )}
          </button>

          {/* Menu Item 7: Employees & Supervisors */}
          <button 
            onClick={() => setActiveTab('employees')}
            className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${
              activeTab === 'employees' 
                ? 'bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-950/40 font-black' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4" />
              <div className="flex flex-col text-right">
                <span>مدیریت کارمندان و سرپرستان</span>
                <span className={`text-[9px] ${activeTab === 'employees' ? 'text-slate-900/80' : 'text-slate-500'}`}>پایش پرسنلی و پیشگیری از تخلف</span>
              </div>
            </div>
            {employees.some(e => e.status === 'Suspended') && (
              <span className="text-[9px] bg-rose-600 text-white font-black px-1.5 py-0.5 rounded-full animate-pulse">تعلیق</span>
            )}
          </button>

          {/* Quick Developer Credentials Card */}
          <div className="mt-6 bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4.5 flex flex-col gap-3 backdrop-blur-sm shadow-xl">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-black text-slate-200">کلیدهای اتصال API</span>
            </div>
            
            <div className="flex flex-col gap-1">
              <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Sandbox API Key</span>
              <div className="flex items-center justify-between bg-slate-950 border border-slate-900 px-2.5 py-2 rounded-xl text-[10.5px] font-mono group">
                <span className="truncate text-slate-400 select-all" title={activeMerchantObj?.apiKey}>
                  {activeMerchantObj?.apiKey ? `${activeMerchantObj.apiKey.substring(0, 16)}...` : 'صادر نشده'}
                </span>
                <button 
                  onClick={() => handleCopyText(activeMerchantObj?.apiKey || '', 'apikey')}
                  className="text-slate-500 hover:text-emerald-400 transition"
                >
                  {copiedId === 'apikey' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 pt-1">
              <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">امضای دیجیتال وب‌هوک</span>
              <p className="text-[10px] text-slate-400 leading-relaxed text-right">
                سامانه به ازای هر رویداد موفق، بدنه تراکنش را به همراه امضای دیجیتال <code className="font-mono text-emerald-400 bg-slate-950 px-1 py-0.5 rounded">HMAC-SHA256</code> به سرور شما صادر می‌کند.
              </p>
            </div>
          </div>

          {/* Mini Security Log ticker */}
          <div className="mt-4 bg-slate-950 border border-slate-900/80 rounded-2xl p-4">
            <span className="text-[10px] text-slate-500 font-black tracking-wider block mb-2.5 uppercase">آخرین هشدارهای امنیتی ممیزی</span>
            <div className="flex flex-col gap-2 max-h-32 overflow-y-auto pr-1">
              {auditLogs.filter(log => log.type === 'Security').slice(0, 2).map(log => (
                <div key={log.id} className="text-[10px] leading-relaxed border-b border-slate-900/40 pb-2 last:border-0">
                  <div className="flex justify-between text-slate-400">
                    <span className="font-black text-rose-400">{log.action}</span>
                    <span className="font-mono text-slate-600 text-[9px]">
                      {new Date(log.timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-1 text-[9.5px] leading-relaxed">{log.details}</p>
                </div>
              ))}
            </div>
          </div>
        </nav>

        {/* ========================================== */}
        {/* MAIN DISPLAY AREA                          */}
        {/* ========================================== */}
        <div className="flex-1 bg-[#0b0f1a] border border-slate-800/80 rounded-2xl shadow-2xl p-5 md:p-6 overflow-hidden min-h-[600px] flex flex-col justify-between">
          
          <div>
            {/* Live Security/Tampering Warnings Block */}
            {systemAlerts.filter(alert => alert.type === 'Security' && !alert.isRead).length > 0 && (
              <div className="mb-6 bg-rose-500/10 border-2 border-rose-500/30 rounded-2xl p-4 flex gap-4 items-start shadow-lg shadow-rose-950/20 animate-fadeIn">
                <div className="bg-rose-500/20 p-2.5 rounded-xl border border-rose-500/30 text-rose-400">
                  <AlertTriangle className="w-5 h-5 animate-bounce" />
                </div>
                <div className="flex-1 text-right">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-rose-300">🚨 سیستم هوشمند پایش تقلب داخلی - تعلیق فوری دسترسی پرسنل</h3>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(systemAlerts.filter(alert => alert.type === 'Security' && !alert.isRead)[0].timestamp).toLocaleTimeString('fa-IR')}
                    </span>
                  </div>
                  <p className="text-xs text-rose-200/90 leading-relaxed mt-1.5">
                    {systemAlerts.filter(alert => alert.type === 'Security' && !alert.isRead)[0].message}
                  </p>
                  <div className="mt-3 flex gap-2 justify-end">
                    <button 
                      onClick={() => {
                        // Mark as read in frontend to clear
                        const updatedAlerts = systemAlerts.map(a => a.type === 'Security' ? { ...a, isRead: true } : a);
                        setSystemAlerts(updatedAlerts);
                      }}
                      className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-rose-300 text-[10.5px] font-bold rounded-lg border border-slate-800 transition cursor-pointer"
                    >
                      تایید و بستن هشدار
                    </button>
                    <button 
                      onClick={() => {
                        setActiveTab('employees');
                        // Also clear
                        const updatedAlerts = systemAlerts.map(a => a.type === 'Security' ? { ...a, isRead: true } : a);
                        setSystemAlerts(updatedAlerts);
                      }}
                      className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white text-[10.5px] font-black rounded-lg transition cursor-pointer"
                    >
                      مشاهده در بخش کارمندان
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 1. DASHBOARD VIEW */}
            {activeTab === 'dashboard' && (
              <div className="flex flex-col gap-6 animate-fadeIn">
                
                {/* Dashboard Intro */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <LayoutDashboard className="w-5 h-5 text-emerald-400" />
                      داشبورد مالی و تراکنش‌های {activeMerchantObj?.name}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      خلاصه درآمد، وضعیت درگاه‌ها، نرخ ریسک ضدتقلب و مدیریت تسویه حساب در یک نگاه
                    </p>
                  </div>
                  <button 
                    onClick={() => fetchState(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 active:scale-95 text-xs text-slate-300 rounded-xl border border-slate-800 transition duration-200 cursor-pointer font-bold"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-slate-400 ${refreshing ? 'animate-spin' : ''}`} />
                    <span>بروزرسانی داده‌ها</span>
                  </button>
                </div>

                {/* Performance Metrics Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Metric 1: Pending Balance */}
                  <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4.5 flex flex-col justify-between hover:border-emerald-500/20 transition-all duration-300 shadow-md group">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-xs font-bold">موجودی معلق (در انتظار تسویه)</span>
                      <ArrowUpRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                    <div>
                      <div className="text-lg font-black text-emerald-400 font-mono tracking-tight">
                        {formatToman(activeMerchantObj?.balance || 0)}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">واریز آنی به حساب پایا با کلیک بر تسویه حساب</p>
                    </div>
                  </div>

                  {/* Metric 2: Settled Balance */}
                  <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4.5 flex flex-col justify-between hover:border-blue-500/20 transition-all duration-300 shadow-md group">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-xs font-bold">مجموع تسویه شده‌های گذشته</span>
                      <CheckCircle2 className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-lg font-black text-blue-400 font-mono tracking-tight">
                        {formatToman(activeMerchantObj?.settledBalance || 0)}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">کل تراکنش‌های پایا انتقال یافته به بانک مقصد</p>
                    </div>
                  </div>

                  {/* Metric 3: Total Sales Transactions count */}
                  <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4.5 flex flex-col justify-between hover:border-purple-500/20 transition-all duration-300 shadow-md group">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-xs font-bold">مجموع تراکنش‌های پردازش شده</span>
                      <TrendingUp className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <div className="text-lg font-black text-white font-mono tracking-tight">
                        {merchantTransactions.length} عدد
                      </div>
                      <div className="flex gap-2 text-[10px] text-slate-500 mt-1">
                        <span className="text-emerald-400 font-bold">{successTx.length} موفق</span>
                        <span>/</span>
                        <span className="text-rose-400 font-bold">{merchantTransactions.length - successTx.length} مسدود و ناموفق</span>
                      </div>
                    </div>
                  </div>

                  {/* Metric 4: Risk / Fraud index */}
                  <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4.5 flex flex-col justify-between hover:border-amber-500/20 transition-all duration-300 shadow-md group">
                    <div className="flex items-center justify-between text-slate-400 mb-2">
                      <span className="text-xs font-bold">ضریب تقلب و ریسک درگاه</span>
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                      <div className={`text-lg font-black font-mono tracking-tight ${
                        Number(fraudRate) > 15 ? 'text-rose-400' : Number(fraudRate) > 5 ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        {fraudRate}%
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">نرخ تراکنش‌های مشکوک مسدود شده توسط فایروال</p>
                    </div>
                  </div>

                </div>

                {/* Interactive Chart Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column - Financial Area Chart (Recharts) */}
                  <div className="lg:col-span-2 bg-slate-900/20 border border-slate-800/80 rounded-2xl p-4 shadow-xl">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-xs font-bold text-slate-300">نمودار زمانی حجم تراکنش‌های موفق و ریسک امنیتی</span>
                      <span className="text-[10px] text-slate-500 font-mono">Real-time Timeline (Seconds)</span>
                    </div>
                    
                    {chartData.length > 0 ? (
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                              <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                            <XAxis dataKey="time" stroke="#64748b" fontSize={9} />
                            <YAxis stroke="#64748b" fontSize={9} />
                            <Tooltip contentStyle={{ backgroundColor: '#0c0f1a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '11px', textAlign: 'right' }} />
                            <Area type="monotone" dataKey="حجم (تومان)" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorVolume)" />
                            <Area type="monotone" dataKey="امتیاز ریسک" stroke="#ef4444" strokeWidth={1.5} fillOpacity={0.6} fill="url(#colorRisk)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="h-60 flex flex-col items-center justify-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                        <span>تراکنشی یافت نشد.</span>
                        <button 
                          onClick={() => setActiveTab('playground')}
                          className="mt-2 text-emerald-400 hover:underline flex items-center gap-1 font-bold"
                        >
                          شبیه‌سازی اولین تراکنش در درگاه پرداخت
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Right Column - Gateway Breakdown & Webhook URL Configuration */}
                  <div className="flex flex-col gap-4">
                    
                    {/* Gateway distribution Pie / Bar simulation */}
                    <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-4.5 flex-1 shadow-xl">
                      <span className="text-xs font-bold text-slate-300 block mb-4">سهم درگاه‌های شتاب متصل (Gateway Share)</span>
                      
                      {gatewayStats.length > 0 ? (
                        <div className="flex flex-col gap-4">
                          <div className="h-40 relative">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={gatewayStats}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={45}
                                  outerRadius={60}
                                  paddingAngle={4}
                                  dataKey="value"
                                >
                                  {gatewayStats.map((entry, index) => {
                                    const COLORS = ['#10b981', '#06b6d4', '#6366f1', '#3b82f6'];
                                    return <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />;
                                  })}
                                </Pie>
                                <Tooltip formatter={(value: any) => formatTomanEn(Number(value))} contentStyle={{ backgroundColor: '#0c0f1a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="flex flex-col gap-2.5">
                            {gatewayStats.map((gw, idx) => {
                              const COLORS = ['#10b981', '#06b6d4', '#6366f1', '#3b82f6'];
                              return (
                                <div key={idx} className="flex flex-col gap-1.5 text-xs">
                                  <div className="flex justify-between items-center text-slate-400 font-medium">
                                    <div className="flex items-center gap-2">
                                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                                      <span>درگاه بانکی {gw.name}</span>
                                    </div>
                                    <span className="font-mono text-slate-300 font-bold">{formatTomanEn(gw.value)}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-500 text-center py-12">
                          در انتظار ثبت اولین خرید موفق...
                        </div>
                      )}
                    </div>

                    {/* Quick Settings - Update Webhook endpoint */}
                    <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-4 shadow-xl">
                      <div className="flex items-center gap-1.5 mb-2.5">
                        <Globe className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-bold text-slate-300">آدرس وب‌هوک فراخوانی (Webhook URL)</span>
                      </div>
                      <form onSubmit={handleUpdateWebhook} className="flex flex-col gap-2">
                        <input 
                          type="url" 
                          required
                          value={webhookUrlInput}
                          onChange={(e) => setWebhookUrlInput(e.target.value)}
                          placeholder="https://your-api.com/webhooks/pay"
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-slate-300 font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                        <button 
                          type="submit" 
                          disabled={updatingWebhook}
                          className="w-full bg-slate-900 hover:bg-slate-800 active:scale-95 text-slate-200 text-xs font-bold py-2 rounded-xl transition duration-200 border border-slate-800 hover:border-slate-700 cursor-pointer"
                        >
                          {updatingWebhook ? 'در حال ثبت...' : 'بروزرسانی آدرس وب‌هوک'}
                        </button>
                      </form>
                    </div>

                  </div>

                </div>

                {/* Brand-New Analysis Row */}
                <div className="bg-[#0b101d] border border-slate-800/80 rounded-2xl p-5 shadow-xl">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5.5">
                    <div>
                      <span className="text-xs font-bold text-slate-300 block">گزارش توزیع سلامت تراکنش‌ها و سپر امنیتی</span>
                      <span className="text-[10px] text-slate-500 mt-0.5 block">بررسی آماری تراکنش‌های موفق و مسدود شده توسط سیستم لایه ضدتقلب آرتاپی</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-500/20 font-mono font-bold">Secure Firewall Stats</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    {/* Left Column - Recharts Bar Chart */}
                    <div className="md:col-span-2 h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusStatsData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.2} />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={9.5} />
                          <YAxis stroke="#64748b" fontSize={9.5} />
                          <Tooltip contentStyle={{ backgroundColor: '#0c0f1a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '11px', textAlign: 'right' }} />
                          <Bar dataKey="تعداد" radius={[6, 6, 0, 0]} maxBarSize={45}>
                            {statusStatsData.map((entry, index) => {
                              const colors = ['#10b981', '#f43f5e', '#64748b'];
                              return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                            })}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Right Column - Status and Tips */}
                    <div className="bg-[#070a12] border border-slate-900 p-4.5 rounded-xl flex flex-col gap-3">
                      <span className="text-[11px] font-black text-slate-400 tracking-wider block uppercase border-b border-slate-900 pb-2">وضعیت فعال دیوار آتش زنده</span>
                      
                      <div className="flex flex-col gap-2.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-medium">موفقیت‌آمیز (تایید شده):</span>
                          <span className="text-emerald-400 font-black font-mono">{successTx.length} تراکنش</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-medium">حملات فیشینگ متوقف شده:</span>
                          <span className="text-rose-400 font-black font-mono">{fraudTx.length} مورد</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-medium font-semibold">نرخ حفاظت خودکار:</span>
                          <span className="text-indigo-400 font-bold font-mono">100.0% Protected</span>
                        </div>
                      </div>

                      <div className="text-[9.5px] text-slate-500 leading-relaxed text-right mt-1.5 border-t border-slate-900/60 pt-2">
                        🛡️ <strong>پروتکل دفاع پویا:</strong> تمام درخواست‌های درگاه پایا و شبکه شتاب آرتاپی از فیلتر امضای کارت بانکی، اعتبار دامنه ایمیل و بازرسی همزمان با آدرس جغرافیایی آی‌پی عبور می‌کنند.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Transactions Peek list */}
                <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-5 shadow-xl">
                  <div className="flex justify-between items-center mb-4.5">
                    <span className="text-xs font-bold text-slate-300">آخرین تراکنش‌های ثبت شده اخیر</span>
                    <button 
                      onClick={() => setActiveTab('transactions')}
                      className="text-xs text-emerald-400 hover:underline font-bold"
                    >
                      مشاهده کل تراکنش‌ها ←
                    </button>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-right text-slate-300">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-500 font-semibold">
                          <th className="py-2.5">شناسه مرجع</th>
                          <th className="py-2.5">ساعت و تاریخ</th>
                          <th className="py-2.5">مبلغ تراکنش</th>
                          <th className="py-2.5">درگاه اتصال</th>
                          <th className="py-2.5">آدرس IP و کشور</th>
                          <th className="py-2.5">امتیاز ریسک فایروال</th>
                          <th className="py-2.5">وضعیت نهایی</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        {merchantTransactions.slice(0, 4).map((tx) => (
                          <tr key={tx.id} className="hover:bg-slate-900/20 transition-colors">
                            <td className="py-3 font-mono text-slate-400 font-bold select-all">{tx.id}</td>
                            <td className="py-3 text-slate-400">
                              {new Date(tx.timestamp).toLocaleString('fa-IR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </td>
                            <td className="py-3 font-bold text-white font-mono">{formatToman(tx.amount)}</td>
                            <td className="py-3 text-slate-400 font-medium">{tx.gateway}</td>
                            <td className="py-3 font-mono text-slate-400">{tx.ipAddress} <span className="text-[10px] text-slate-500">({tx.location})</span></td>
                            <td className="py-3">
                              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold font-mono ${
                                tx.riskScore > 70 ? 'bg-rose-950/40 text-rose-400 border border-rose-500/10' : tx.riskScore > 30 ? 'bg-amber-950/40 text-amber-400 border border-amber-500/10' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/10'
                              }`}>
                                {tx.riskScore}% Risk
                              </span>
                            </td>
                            <td className="py-3">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                                tx.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400' : tx.status === 'Fraud' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'
                              }`}>
                                <span className={`h-1.5 w-1.5 rounded-full ${
                                  tx.status === 'Success' ? 'bg-emerald-400' : tx.status === 'Fraud' ? 'bg-rose-400' : 'bg-slate-400'
                                }`}></span>
                                {tx.status === 'Success' ? 'موفق' : tx.status === 'Fraud' ? 'مسدود تقلب' : 'ناموفق'}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {merchantTransactions.length === 0 && (
                          <tr>
                            <td colSpan={7} className="text-center py-8 text-slate-500">
                              تراکنشی جهت نمایش برای این پذیرنده پیدا نشد.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* 2. PLAYGROUND SIMULATOR VIEW */}
            {activeTab === 'playground' && (
              <div className="flex flex-col gap-6 animate-fadeIn">
                
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Code className="w-5 h-5 text-emerald-400" />
                    شبیه‌ساز هوشمند درگاه پرداخت و وب‌سایت پذیرنده (API Sandbox)
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    در این بخش می‌توانید پرداخت‌های مشتریان را به صورت شبیه‌سازی شده تست کنید و تاثیر آنتی‌فرود (Anti-Fraud Engine) سامانه آرتاپِی را مشاهده کنید.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  
                  {/* Left Column - Form controls to send request */}
                  <form onSubmit={handleSimulatePayment} className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
                    <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider pb-2 border-b border-slate-800">
                      مشخصات درگاه و پرداخت مشتری
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">مبلغ پرداختی مشتری (تومان)</label>
                        <input 
                          type="number" 
                          required
                          value={playAmount}
                          onChange={(e) => setPlayAmount(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                        <span className="text-[9px] text-slate-500 mt-1 block">تراکنش‌های بالای ۴۰ میلیون دارای ضریب ریسک بالاتر هستند</span>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">درگاه پرداخت شتاب</label>
                        <select 
                          value={playGateway}
                          onChange={(e) => setPlayGateway(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 cursor-pointer"
                        >
                          <option value="Saman Bank">بانک سامان (Saman Bank)</option>
                          <option value="Mellat Bank">بانک ملت (Mellat Bank)</option>
                          <option value="ZarinPal Proxy">زرین‌پال (ZarinPal Proxy)</option>
                          <option value="Shaparak Direct">شاپرک مستقیم (Shaparak Direct)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">شماره کارت مشتری (ماسک شده)</label>
                        <input 
                          type="text" 
                          required
                          value={playCard}
                          onChange={(e) => setPlayCard(e.target.value)}
                          placeholder="6037-9912-8843-1256"
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">ایمیل مشتری پرداخت‌کننده</label>
                        <input 
                          type="email" 
                          required
                          value={playEmail}
                          onChange={(e) => setPlayEmail(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">آدرس IP مشتری (تست ممیزی)</label>
                        <input 
                          type="text" 
                          required
                          value={playIp}
                          onChange={(e) => setPlayIp(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                        <span className="text-[9px] text-slate-500 mt-1 block">آدرس IPهای خارجی (شروع با 45) به عنوان تقلب شناسایی می‌شوند</span>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">موقعیت جغرافیایی IP</label>
                        <input 
                          type="text" 
                          required
                          value={playLocation}
                          onChange={(e) => setPlayLocation(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1 font-semibold">شرح فاکتور خرید (افزودن fail_test برای لغو عمدی درگاه)</label>
                      <input 
                        type="text" 
                        required
                        value={playDescription}
                        onChange={(e) => setPlayDescription(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500"
                      />
                    </div>

                    <button 
                      type="submit" 
                      disabled={playLoading}
                      className="w-full mt-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-slate-950 font-black text-xs py-3 rounded-xl transition shadow-lg shadow-emerald-950/30 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {playLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                          <span>در حال استعلام از شبکه بانکی و دیوار آتش آرتا...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 text-slate-950" />
                          <span>پردازش تراکنش در درگاه بانکی (Submit API Payment)</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Right Column - Dynamic Credit Card & Live Receipt */}
                  <div className="flex flex-col gap-6">
                    
                    {/* Live Virtual Interactive Card */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[11px] font-black text-slate-500 tracking-wider block uppercase mb-1">کارت بانکی تراکنش فعال</span>
                      <VirtualCreditCard 
                        cardNumber={playCard}
                        email={playEmail}
                        gateway={playGateway}
                        amount={Number(playAmount)}
                        status={playgroundResult ? playgroundResult.status : null}
                      />
                    </div>

                    {/* Live response / Printable Receipt output */}
                    {playgroundResult ? (
                      <FinancialReceipt receipt={playgroundResult} />
                    ) : (
                      <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-8 text-xs text-slate-500 text-center flex flex-col items-center justify-center gap-3 shadow-inner">
                        <Terminal className="w-7 h-7 text-slate-700 animate-pulse" />
                        <span className="font-semibold text-slate-400">در انتظار شبیه‌سازی تراکنش</span>
                        <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed">
                          با کلیک بر دکمه پردازش در فرم مجاور، بدنه وب‌هوک فراخوانی شده و رسید بانکی دیجیتال همراه با تحلیل امتیاز ریسک در این قسمت پدیدار می‌گردد.
                        </p>
                      </div>
                    )}

                  </div>

                </div>

              </div>
            )}

            {/* 3. TRANSACTION LEDGER VIEW */}
            {activeTab === 'transactions' && (
              <TransactionLedger 
                transactions={merchantTransactions} 
                formatToman={formatToman} 
              />
            )}

            {/* 4. SETTLEMENT VIEW */}
            {activeTab === 'settlement' && (
              <div className="flex flex-col gap-6 animate-fadeIn">
                
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-emerald-400" />
                    سامانه تسویه حساب هوشمند پایا (Settlement Core)
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    درآمدهای حاصل از پرداخت‌های موفق در درگاه آرتامهر پس از طی چرخه شاپرک قابل تسویه فوری به حساب شبای ثبت شده پذیرنده هستند.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  
                  {/* Left Column - Request form */}
                  <form onSubmit={handleRequestSettlement} className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
                    <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider pb-2 border-b border-slate-800">
                      ثبت درخواست انتقال پایا فوری
                    </h3>

                    <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-900 shadow-inner flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5">موجودی قابل تسویه درگاه:</span>
                        <span className="text-xl font-black text-emerald-400 font-mono tracking-wide">
                          {formatToman(activeMerchantObj?.balance || 0)}
                        </span>
                      </div>
                      <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                        آماده تسویه
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1 font-semibold">شماره شبای مقصد (IBAN IR...)</label>
                      <input 
                        type="text" 
                        required
                        value={settlementBankInput}
                        onChange={(e) => setSettlementBankInput(e.target.value)}
                        placeholder="IR820120000000001092837461"
                        className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                      />
                      <span className="text-[9px] text-slate-500 mt-1.5 block text-right leading-relaxed">شماره شبا باید متعلق به نام دارنده پروانه پذیرندگی آرتا باشد.</span>
                    </div>

                    <button 
                      type="submit" 
                      disabled={settlementSubmitting || activeMerchantObj?.balance <= 0}
                      className={`w-full mt-2 text-slate-950 font-black text-xs py-3 rounded-xl transition shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                        activeMerchantObj?.balance <= 0 
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed shadow-none' 
                          : 'bg-emerald-600 hover:bg-emerald-500 active:scale-95 shadow-emerald-950/20'
                      }`}
                    >
                      {settlementSubmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                          <span>در حال ممیزی تراکنش‌ها و حواله پایا...</span>
                        </>
                      ) : (
                        <>
                          <ArrowDownLeft className="w-4 h-4 text-slate-950" />
                          <span>تایید و تسویه آنی کل موجودی درگاه (Disburse Out)</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Right Column - Historic settlements ledger */}
                  <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
                    <div>
                      <span className="text-xs font-bold text-slate-300 block mb-3.5">سوابق حواله‌های پایا صادر شده پذیرنده</span>
                      
                      {settlementChartData.length > 0 && (
                        <div className="h-32 mb-4.5 bg-slate-950/40 p-2.5 rounded-xl border border-slate-900/80 shadow-inner">
                          <span className="text-[9px] text-slate-500 font-bold block mb-2 text-right">روند ارزش ریالی تسویه‌های اخیر (تومان):</span>
                          <ResponsiveContainer width="100%" height="80%">
                            <BarChart data={settlementChartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.15} />
                              <XAxis dataKey="date" stroke="#475569" fontSize={8} />
                              <YAxis stroke="#475569" fontSize={8} />
                              <Tooltip formatter={(value: any) => formatToman(Number(value))} contentStyle={{ backgroundColor: '#0c0f1a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '10px', textAlign: 'right' }} />
                              <Bar dataKey="مبلغ" fill="#06b6d4" radius={[4, 4, 0, 0]} maxBarSize={25} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}

                      <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                        {merchantSettlements.map((set) => (
                          <div key={set.id} className="bg-slate-950 border border-slate-900/80 p-3.5 rounded-xl flex items-center justify-between text-xs hover:border-slate-800 transition">
                            <div className="flex flex-col gap-1 text-right">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-slate-400 font-bold">{set.id}</span>
                                <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-2 py-0.5 rounded-lg font-bold border border-emerald-500/20">واریز پایا موفق</span>
                              </div>
                              <span className="font-mono text-slate-500 text-[10px] truncate max-w-xs">{set.bankAccount}</span>
                              <span className="text-[9.5px] text-slate-600 font-mono font-semibold">
                                {new Date(set.timestamp).toLocaleString('fa-IR')}
                              </span>
                            </div>
                            <span className="font-black text-white font-mono text-sm">{formatToman(set.amount)}</span>
                          </div>
                        ))}
                        {merchantSettlements.length === 0 && (
                          <div className="text-center py-10 text-xs text-slate-500 font-sans">
                            تاکنون هیچ تسویه حسابی برای این درگاه انجام نشده است.
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 p-3.5 bg-blue-950/20 border border-blue-900/20 rounded-xl text-[10px] text-slate-400 leading-relaxed text-right">
                      <strong className="text-blue-400 block mb-1">💡 چرخه تسویه حواله مرکزی پایا:</strong>
                      پروتکل یکپارچه ما در ساعت‌های ۸:۰۰، ۱۳:۳۰ و ۱۸:۰۰ روزهای کاری تراکنش‌های تایید شده را بدون کارمزد تسویه می‌کند. با ثبت درخواست تسویه فوق، فرآیند حواله آنی بانک‌های عامل فوراً آغاز می‌شود.
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* 5. RISK ASSESSMENT & AI FRAUD AUDIT */}
            {activeTab === 'ai-fraud' && (
              <div className="flex flex-col gap-6 animate-fadeIn">
                
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-rose-400" />
                    ممیزی و کشف تقلب هوشمند (Gemini AI Audit Core)
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    درگاه آرتاپی مجهز به مفسر هوش مصنوعی فایروال ضدکلاهبرداری کارت به کارت و پرداخت‌های مشکوک به فیشینگ است. تراکنش‌های مشکوک به صورت فوری اسکن و متوقف می‌شوند.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                  
                  {/* Left Column - Manual Audit Tester form */}
                  <form onSubmit={handleTriggerAIAnalysis} className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
                    <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                      <Terminal className="w-4.5 h-4.5 text-rose-400" />
                      <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider">
                        شبیه‌ساز سناریوهای ناهنجاری و ریسک فیشینگ
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">مبلغ پرداختی (تومان)</label>
                        <input 
                          type="number" 
                          required
                          value={fraudAmount}
                          onChange={(e) => setFraudAmount(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">فرکانس تلاش IP در ۱۰ دقیقه</label>
                        <input 
                          type="number" 
                          required
                          value={fraudFrequency}
                          onChange={(e) => setFraudFrequency(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">آدرس IP ورودی</label>
                        <input 
                          type="text" 
                          required
                          value={fraudIp}
                          onChange={(e) => setFraudIp(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">موقعیت فرضی IP</label>
                        <input 
                          type="text" 
                          required
                          value={fraudLocation}
                          onChange={(e) => setFraudLocation(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">دامنه ایمیل خریدار</label>
                        <input 
                          type="text" 
                          required
                          value={fraudEmail}
                          onChange={(e) => setFraudEmail(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white font-mono outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500 text-left"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1 font-semibold">درگاه بانکی واسط</label>
                        <input 
                          type="text" 
                          required
                          value={fraudGateway}
                          onChange={(e) => setFraudGateway(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800/80 text-xs px-3 py-2.5 rounded-xl text-white outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={fraudLoading}
                      className="w-full mt-2 bg-rose-950/60 border border-rose-900/60 hover:bg-rose-900/50 text-rose-300 font-black text-xs py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-rose-950/20"
                    >
                      {fraudLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-rose-300" />
                          <span>در حال ممیزی هوش مصنوعی مدل Gemini 3.5...</span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert className="w-4 h-4 text-rose-400" />
                          <span>اجرای اسکن ضدتقلب هوش مصنوعی</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Right Column - Analysis Report Display */}
                  <div className="flex flex-col gap-4">
                    
                    {/* Animated Scanning Radar Display when loading */}
                    <AiCyberScanner 
                      loading={fraudLoading} 
                      amount={Number(fraudAmount)} 
                      ip={fraudIp} 
                    />

                    {/* Report Results */}
                    {!fraudLoading && (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-2xl">
                        <div>
                          <div className="flex items-center justify-between pb-2 border-b border-slate-900 mb-4">
                            <span className="text-xs font-bold text-slate-300">گزارش ممیزی ریسک سایبری</span>
                            <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2.5 py-0.5 rounded-lg font-bold border border-rose-500/20">Gemini Security</span>
                          </div>

                          {fraudAnalysisResult ? (
                            <div className="flex flex-col gap-4">
                              
                              <div className="flex justify-between items-center bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 shadow-inner">
                                <div>
                                  <span className="text-slate-500 text-[10px] block mb-0.5">امتیاز نهایی ناهنجاری:</span>
                                  <span className={`text-xl font-black font-mono ${
                                    fraudAnalysisResult.riskScore > 70 ? 'text-rose-400 animate-pulse' : fraudAnalysisResult.riskScore > 30 ? 'text-amber-400' : 'text-emerald-400'
                                  }`}>
                                    {fraudAnalysisResult.riskScore}% — {fraudAnalysisResult.level} Risk
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-slate-500 text-[10px] block mb-0.5">وضعیت تصمیم فایروال:</span>
                                  <span className={`text-xs font-black px-3 py-1 rounded-full border ${
                                    fraudAnalysisResult.decision === 'REJECT' 
                                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/25' 
                                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                                  }`}>
                                    {fraudAnalysisResult.decision === 'REJECT' ? 'مسدود تراکنش' : 'تایید پرداخت'}
                                  </span>
                                </div>
                              </div>

                              {/* Radar Chart for Risk Profile */}
                              <div className="bg-[#0b0e17] border border-slate-900 p-3.5 rounded-xl h-56 flex flex-col items-center justify-center">
                                <span className="text-[10px] text-slate-500 block self-start mb-2 font-bold">نگاشت چندبعدی ریسک سایبری (Risk Profile Metrics):</span>
                                <ResponsiveContainer width="100%" height="85%">
                                  <RadarChart cx="50%" cy="50%" outerRadius="68%" data={radarData}>
                                    <PolarGrid stroke="#1e293b" />
                                    <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={9} />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#334155" fontSize={8} />
                                    <Radar name="سیگنال ریسک" dataKey="A" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.25} />
                                  </RadarChart>
                                </ResponsiveContainer>
                              </div>

                              <div className="bg-slate-900/30 p-4 rounded-xl border border-slate-900">
                                <span className="text-[11px] font-black text-slate-300 block mb-2.5">فاکتورهای ریسک تفکیکی:</span>
                                <ul className="list-disc pr-4 text-[11px] text-slate-300 flex flex-col gap-2 leading-relaxed">
                                  {fraudAnalysisResult.primaryFactors.map((factor: string, i: number) => (
                                    <li key={i}>{factor}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="space-y-3.5 text-xs">
                                <div className="bg-[#0b0e17] p-3.5 rounded-xl border border-slate-900">
                                  <strong className="text-[10px] text-slate-500 uppercase block mb-1">استنتاج امنیتی هوش مصنوعی (فارسی):</strong>
                                  <p className="text-[11.5px] text-slate-300 leading-relaxed font-medium">{fraudAnalysisResult.persianReasoning}</p>
                                </div>
                                <div className="bg-[#0b0e17] p-3.5 rounded-xl border border-slate-900">
                                  <strong className="text-[10px] text-slate-500 uppercase block mb-1">پیشنهاد قاعده دیوار آتش پیشنهادی:</strong>
                                  <p className="text-[11.5px] text-emerald-400 font-bold">🛡️ {fraudAnalysisResult.suggestedRule}</p>
                                </div>
                              </div>

                            </div>
                          ) : (
                            <div className="text-xs text-slate-500 text-center py-16 flex flex-col items-center justify-center gap-2">
                              <ShieldAlert className="w-10 h-10 text-slate-800" />
                              <span className="font-bold text-slate-400">در انتظار تکمیل سناریوی آنالیز ریسک</span>
                              <p className="text-[11px] text-slate-500 max-w-xs mt-1">
                                سناریوی دلخواه را تکمیل نموده و برای استعلام امتیاز کلاهبرداری و راهنمایی ممیزی، دکمه ممیزی را فشار دهید.
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="mt-5 p-3 bg-slate-900/50 border border-slate-900 rounded-xl text-[10px] text-slate-400 leading-relaxed text-right">
                          <strong>ملاحظه امنیتی:</strong> سامانه با تحلیل الگوهای فرکانسی آی‌پی‌های مشکوک، تغییر سریع شماره کارت‌های متصل به پایانه و فاکتور جغرافیایی فرانکفورت مانع از نفوذ دزدان فیشینگ می‌گردد.
                        </div>
                      </div>
                    )}

                  </div>

                </div>

              </div>
            )}

            {/* 6. SUPPORT & AI COPILOT VIEW */}
            {activeTab === 'support' && (
              <SupportChat 
                merchantTickets={merchantTickets}
                selectedTicketId={selectedTicketId}
                setSelectedTicketId={setSelectedTicketId}
                ticketSubject={ticketSubject}
                setTicketSubject={setTicketSubject}
                ticketMessage={ticketMessage}
                setTicketMessage={setTicketMessage}
                ticketReplyMessage={ticketReplyMessage}
                setTicketReplyMessage={setTicketReplyMessage}
                ticketSubmitting={ticketSubmitting}
                handleCreateTicket={handleCreateTicket}
                handleSendTicketReply={handleSendTicketReply}
              />
            )}

            {/* 7. EMPLOYEES & SUPERVISORS VIEW */}
            {activeTab === 'employees' && (
              <EmployeeManager 
                employees={employees}
                auditLogs={auditLogs}
                onCreateEmployee={handleCreateEmployee}
                onToggleStatus={handleToggleEmployeeStatus}
                onSimulateTamper={handleSimulateEmployeeTampering}
              />
            )}

          </div>

          {/* ========================================== */}
          {/* SYSTEM FOOTER WITH AUDIT LOG STREAM        */}
          {/* ========================================== */}
          <footer className="mt-8 border-t border-slate-800/50 pt-4 flex flex-col md:flex-row justify-between items-center gap-4">
            
            {/* Live Audit Log Stream display */}
            <div className="w-full flex items-center gap-3 bg-slate-950 px-4 py-3 rounded-2xl border border-slate-900 overflow-hidden shadow-inner">
              <div className="flex items-center gap-1.5 text-[11px] text-amber-500 font-black shrink-0 uppercase tracking-wider">
                <Activity className="w-3.5 h-3.5 animate-pulse" />
                <span>گزارشات ممیزی لایه فایروال (Live Audit Log):</span>
              </div>
              <div className="flex-1 overflow-hidden relative h-5">
                <div className="absolute inset-x-0 top-0 flex flex-col">
                  {auditLogs.slice(0, 1).map((log) => (
                    <div key={log.id} className="text-[11px] text-slate-400 flex items-center justify-between gap-2 select-none">
                      <span className="truncate max-w-xl font-medium">
                        [{log.type}] <strong className="text-slate-300 font-bold">{log.action}:</strong> {log.details}
                      </span>
                      <span className="text-[10px] text-slate-600 font-mono shrink-0">
                        IP: {log.ipAddress} • {new Date(log.timestamp).toLocaleTimeString('fa-IR')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </footer>

        </div>

      </main>

      {/* Outer brand sign line */}
      <div className="py-4 border-t border-slate-900 bg-[#04060b] text-center text-[10px] text-slate-500 tracking-wider">
        ArtaPay Gateway & AI Anti-Fraud Portal — Designed for SAMAN, MELLAT, & SHAPARAK networks in accordance with local banking regulations.
      </div>

      {/* Floating Gemini Copilot Chatbot */}
      <GeminiCopilot onRefreshAllData={fetchState} />

    </div>
  );
}
