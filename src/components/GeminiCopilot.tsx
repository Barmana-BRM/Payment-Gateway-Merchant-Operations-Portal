import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  Bot, 
  User, 
  Loader2, 
  ShieldAlert, 
  Database, 
  Terminal,
  HelpCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { ChatMessage } from '../types';

interface GeminiCopilotProps {
  onRefreshAllData?: () => void;
}

export default function GeminiCopilot({ onRefreshAllData }: GeminiCopilotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'سلام جناب مدیر کل، من **دستیار هوشمند مانیتورینگ آرتاپی** هستم. به کلان‌داده پذیرندگان، ریزتراکنش‌های شتاب، تیکت‌های پشتیبانی، لاگ‌های حسابرسی پرسنل و هشدارهای فایروال متصل هستم.\n\nچه نوع گزارش مانیتورینگ یا تحلیلی لازم دارید؟ می‌توانید مستقیماً سوال بپرسید یا از کلیدهای میانبر زیر استفاده کنید.',
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToBottom, 100);
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg]
        })
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: data.text,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        throw new Error('Failed to fetch Gemini response');
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: '❌ **خطا در برقراری ارتباط:** متأسفانه خطایی در اتصال به موتور هوش مصنوعی رخ داد. لطفاً چند لحظه دیگر تلاش فرمایید.',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
      if (onRefreshAllData) onRefreshAllData();
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const suggestions = [
    {
      title: '🚨 گزارش تقلب و تراکنش‌های مشکوک',
      prompt: 'یک گزارش کامل از پایش تقلب و تراکنش‌های مشکوک اخیر به همراه شناسه‌ها و فاکتورهای ریسک ارائه بده.'
    },
    {
      title: '👥 حسابرسی وضعیت کارمندان و سرپرستان',
      prompt: 'وضعیت کارمندان و سرپرستان بخش‌های مختلف را بررسی کن. آیا کارمند تعلیق‌شده یا فعالیت مشکوکی در سیستم ثبت شده است؟'
    },
    {
      title: '💼 مانیتورینگ مالی و تراز پذیرندگان',
      prompt: 'یک خلاصه از وضعیت تراز مالی پذیرندگان، مجموع موجودی‌ها و تراکنش‌های موفق کل شبکه آرتاپی به من بده.'
    }
  ];

  return (
    <>
      {/* Floating launcher button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-black px-4.5 py-4 rounded-full shadow-2xl hover:shadow-emerald-500/20 active:scale-95 transition-all duration-300 flex items-center gap-2 border border-emerald-400/40 cursor-pointer group"
        id="floating-chatbot-trigger"
        title="دستیار مانیتورینگ هوش مصنوعی آرتاپی"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-950 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-slate-900"></span>
        </span>
        <span className="text-xs font-black tracking-wide pr-1 group-hover:scale-105 transition-transform duration-200">دستیار هوشمند جمنای</span>
        <Sparkles className="w-5 h-5 text-slate-950 animate-pulse" />
      </button>

      {/* Drawer overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 transition-opacity duration-300 animate-fadeIn"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Slide-out Panel */}
      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-[#070b14]/98 border-l border-slate-800/80 shadow-2xl flex flex-col justify-between transition-transform duration-300 ease-out transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        id="gemini-chatbot-drawer"
        style={{ direction: 'rtl' }}
      >
        {/* Header */}
        <div className="bg-slate-900/40 p-4.5 border-b border-slate-800/80 flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-2xl text-emerald-400">
              <Bot className="w-5 h-5" />
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white">دستیار مانیتورینگ آرتاپی</h3>
                <span className="text-[9px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-md font-bold">Gemini Live</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">متصل به پایگاه داده زنده پذیرندگان، تراکنش‌ها و پرسنل</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-900 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4.5 space-y-4 bg-slate-950/20">
          {messages.map((msg) => {
            const isAi = msg.sender === 'assistant';
            return (
              <div 
                key={msg.id} 
                className={`flex gap-3 max-w-[85%] ${isAi ? 'mr-0 ml-auto' : 'mr-auto ml-0 flex-row-reverse'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                  isAi 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-slate-900 text-slate-300 border-slate-800'
                }`}>
                  {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble message */}
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed text-right font-medium ${
                  isAi 
                    ? 'bg-[#0e1424] text-slate-200 border border-slate-850/60 rounded-tr-none' 
                    : 'bg-emerald-600 text-slate-950 font-bold rounded-tl-none'
                }`}>
                  {/* Simplistic formatted rendering */}
                  <p className="whitespace-pre-line">
                    {msg.text}
                  </p>
                  <span className={`text-[8.5px] block mt-2 text-left font-mono ${isAi ? 'text-slate-500' : 'text-slate-950/60'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Loader */}
          {isLoading && (
            <div className="flex gap-3 max-w-[85%] mr-0 ml-auto">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-[#0e1424] text-slate-400 p-3.5 rounded-2xl rounded-tr-none text-xs border border-slate-850/60 flex items-center gap-2">
                <span>جمنای در حال تحلیل کلان‌داده مانیتورینگ مالی...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Buttons */}
        {messages.length === 1 && !isLoading && (
          <div className="px-4.5 py-2.5 border-t border-slate-900/60 bg-slate-950/40 space-y-2">
            <span className="text-[10px] text-slate-500 block font-black uppercase mb-1">پیشنهادهای دسترسی سریع مانیتورینگ:</span>
            <div className="flex flex-col gap-1.5">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleSuggestionClick(s.prompt)}
                  className="w-full text-right bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-white px-3 py-2 rounded-xl text-[11px] font-bold border border-slate-850 transition flex items-center justify-between cursor-pointer group"
                >
                  <span>{s.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-emerald-400 group-hover:translate-x-[-3px] transition-all" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer Input Form */}
        <div className="p-4 bg-[#0a0f1b] border-t border-slate-800/80">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputText);
            }}
            className="flex gap-2"
          >
            <input 
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="مثال: گزارش مانیتورینگ مالی امروز را صادر کن..."
              className="flex-1 bg-slate-950 border border-slate-850 text-xs px-3 py-3 rounded-xl text-white outline-none focus:border-emerald-500/50 text-right"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-slate-950 font-black px-4.5 rounded-xl transition flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4 transform rotate-180" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
