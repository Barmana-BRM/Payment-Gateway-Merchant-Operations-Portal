import React from 'react';
import { Send, LifeBuoy, RefreshCw, MessageSquare, PlusCircle, Sparkles, BookOpen, Terminal } from 'lucide-react';
import { Ticket } from '../types';

interface SupportChatProps {
  merchantTickets: Ticket[];
  selectedTicketId: string | null;
  setSelectedTicketId: (id: string | null) => void;
  ticketSubject: string;
  setTicketSubject: (sub: string) => void;
  ticketMessage: string;
  setTicketMessage: (msg: string) => void;
  ticketReplyMessage: string;
  setTicketReplyMessage: (msg: string) => void;
  ticketSubmitting: boolean;
  handleCreateTicket: (e: React.FormEvent) => void;
  handleSendTicketReply: (e: React.FormEvent) => void;
}

export default function SupportChat({
  merchantTickets,
  selectedTicketId,
  setSelectedTicketId,
  ticketSubject,
  setTicketSubject,
  ticketMessage,
  setTicketMessage,
  ticketReplyMessage,
  setTicketReplyMessage,
  ticketSubmitting,
  handleCreateTicket,
  handleSendTicketReply
}: SupportChatProps) {

  // Quick suggestion prompts
  const suggestions = [
    {
      label: 'احراز امضا وب‌هوک',
      subject: 'روش تایید هدر X-Arta-Signature در وب‌هوک نود جی‌اس',
      message: 'سلام، لطفاً یک نمونه کد به زبان Node.js/Express برای تایید هدر امنیتی X-Arta-Signature با استفاده از الگوریتم HMAC-SHA256 قرار دهید.'
    },
    {
      label: 'سقف تراکنش شاپرک',
      subject: 'سقف تراکنش‌های روزانه درگاه‌های پرداخت شتاب',
      message: 'با سلام، سقف مجاز پرداخت برای کارت‌های بانکی معمولی در درگاه‌های سامان و ملت و شرایط افزایش سقف تراکنش به چه صورت است؟'
    },
    {
      label: 'محدودیت IPها',
      subject: 'تنظیم لیست مجاز IP سرور وب‌هوک',
      message: 'سلام، لیست آدرس‌های IP خروجی سرورهای آرتاپی برای باز کردن دسترسی دیوار آتش (Firewall) پذیرنده چیست؟'
    }
  ];

  const activeTicket = merchantTickets.find(t => t.id === selectedTicketId);

  return (
    <div className="flex flex-col gap-6 animate-fadeIn">
      
      {/* Tab Header */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-emerald-400 animate-pulse" />
          پشتیبانی فنی و همکار کمکی هوش مصنوعی (AI Support Co-Pilot)
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          درخواست‌های فنی خود در خصوص درگاه، وب‌هوک و یکپارچه‌سازی وب‌سایت را ثبت کنید. هوش مصنوعی اختصاصی آرتاپِی بلافاصله پاسخ‌های فنی و کدهای نمونه لازم را به تیکت شما ضمیمه می‌کند!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left column: Raise a ticket form */}
        <div className="lg:col-span-1 bg-slate-900/40 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4.5 backdrop-blur-sm">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-800">
            <PlusCircle className="w-4.5 h-4.5 text-emerald-400" />
            <span className="text-xs font-black text-slate-200">
              ایجاد تیکت پشتیبانی جدید
            </span>
          </div>

          {/* Quick recommendations */}
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((sug, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setTicketSubject(sug.subject);
                  setTicketMessage(sug.message);
                }}
                className="text-[10px] bg-slate-950 hover:bg-emerald-950/40 hover:text-emerald-300 text-slate-400 px-2.5 py-1.5 rounded-lg border border-slate-800 hover:border-emerald-500/30 transition cursor-pointer flex items-center gap-1"
              >
                <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                <span>{sug.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleCreateTicket} className="flex flex-col gap-3.5">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">موضوع تیکت</label>
              <input 
                type="text" 
                required
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="مثلاً: روش تایید امضا دیجیتال وب‌هوک"
                className="w-full bg-slate-950 border border-slate-800/80 focus:border-emerald-500/50 text-xs px-3 py-2.5 rounded-lg text-white outline-none focus:ring-1 focus:ring-emerald-500/20 text-right"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">شرح پیام فنی</label>
              <textarea 
                required
                rows={5}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="لطفاً کد خطا، تکه کد یا سوال فنی خود را وارد کنید..."
                className="w-full bg-slate-950 border border-slate-800/80 focus:border-emerald-500/50 text-xs px-3 py-2.5 rounded-lg text-white outline-none focus:ring-1 focus:ring-emerald-500/20 text-right leading-relaxed"
              />
            </div>

            <button 
              type="submit" 
              disabled={ticketSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-slate-950 text-xs font-black py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/25"
            >
              {ticketSubmitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-950" />
                  <span>تحلیل تیکت با موتور هوش مصنوعی...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 text-slate-950" />
                  <span>ثبت تیکت و پاسخ آنی هوش مصنوعی</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right column: Ticket Index list and Conversation Area */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          
          {/* Active tickets index list */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
            <span className="text-xs font-bold text-slate-300 block mb-3.5">تیکت‌های پشتیبانی فعال شما</span>
            
            <div className="flex flex-col gap-2 max-h-44 overflow-y-auto pr-1">
              {merchantTickets.map((tck) => (
                <div 
                  key={tck.id} 
                  onClick={() => setSelectedTicketId(tck.id)}
                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between ${
                    selectedTicketId === tck.id 
                      ? 'bg-slate-800/60 border-emerald-500/50 text-white' 
                      : 'bg-slate-950 border-slate-900/80 text-slate-400 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex flex-col gap-1 text-right">
                    <span className="font-bold text-slate-200">{tck.subject}</span>
                    <span className="text-[10px] text-slate-500">
                      شناسه تیکت: {tck.id} • {new Date(tck.timestamp).toLocaleString('fa-IR')}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    tck.status === 'Open' 
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}>
                    {tck.status === 'Open' ? 'در انتظار بررسی' : 'پاسخ داده شده'}
                  </span>
                </div>
              ))}
              {merchantTickets.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-500 font-sans border border-dashed border-slate-800 rounded-xl">
                  تاکنون هیچ تیکتی ثبت نکرده‌اید. فرم سمت چپ را پر کنید تا اولین تیکت ثبت شود.
                </div>
              )}
            </div>
          </div>

          {/* Active Thread bubble chat layout */}
          {selectedTicketId && activeTicket ? (
            <div className="bg-slate-950 border border-slate-850 rounded-2xl p-5 flex flex-col gap-4 shadow-2xl">
              
              {/* Thread Info top bar */}
              <div className="flex justify-between items-center pb-3 border-b border-slate-900">
                <div>
                  <h4 className="text-xs font-black text-white">{activeTicket.subject}</h4>
                  <span className="text-[10px] text-slate-500">شروع تیکت: {new Date(activeTicket.timestamp).toLocaleString('fa-IR')}</span>
                </div>
                <span className="text-[10px] bg-slate-900 px-2.5 py-1 rounded-lg font-mono text-slate-400 border border-slate-800">{activeTicket.id}</span>
              </div>

              {/* Chat replies list container */}
              <div className="flex flex-col gap-4 max-h-80 overflow-y-auto pr-1.5 pb-2">
                {activeTicket.replies.map((rep) => (
                  <div 
                    key={rep.id} 
                    className={`p-4 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                      rep.sender === 'Merchant' 
                        ? 'bg-slate-900 text-slate-200 mr-auto text-left rounded-tl-none border border-slate-800' 
                        : rep.sender === 'AI Support Co-Pilot'
                          ? 'bg-emerald-950/30 border border-emerald-900/30 text-emerald-300 ml-auto text-right rounded-tr-none'
                          : 'bg-slate-800 text-slate-200 ml-auto text-right rounded-tr-none'
                    }`}
                  >
                    {/* Speaker Header */}
                    <div className="flex items-center gap-2 mb-2 text-[10px] text-slate-400">
                      <strong className={rep.sender === 'AI Support Co-Pilot' ? 'text-emerald-400 flex items-center gap-1 font-black' : 'text-slate-300'}>
                        {rep.sender === 'AI Support Co-Pilot' && <Sparkles className="w-3 h-3 text-emerald-400" />}
                        {rep.sender === 'Merchant' ? 'تیم توسعه‌دهنده پذیرنده' : rep.sender === 'AI Support Co-Pilot' ? '🤖 همکار هوش مصنوعی آرتاپِی' : 'پشتیبان رسمی آرتا'}
                      </strong>
                      <span>•</span>
                      <span className="font-mono text-[9px]">{new Date(rep.timestamp).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    {/* Speech message (support styled code blocks inside message if pre-formatted) */}
                    {rep.message.includes('```') ? (
                      <div className="space-y-2">
                        {rep.message.split('```').map((chunk, idx) => {
                          if (idx % 2 === 1) {
                            // Monospace code block chunk
                            return (
                              <pre key={idx} className="bg-slate-950 border border-slate-800 p-3 rounded-lg overflow-x-auto text-[11px] font-mono text-emerald-400 text-left leading-relaxed">
                                <code>{chunk.replace(/^[a-zA-Z0-9-]+\n/, '')}</code>
                              </pre>
                            );
                          }
                          return <p key={idx} className="whitespace-pre-line text-[11px] leading-relaxed text-right">{chunk}</p>;
                        })}
                      </div>
                    ) : (
                      <p className="whitespace-pre-line text-[11px] leading-relaxed">{rep.message}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Send Custom reply inline */}
              <form onSubmit={handleSendTicketReply} className="flex gap-2 pt-3 border-t border-slate-900">
                <input 
                  type="text" 
                  required
                  value={ticketReplyMessage}
                  onChange={(e) => setTicketReplyMessage(e.target.value)}
                  placeholder="پاسخ خود به تیکت را بنویسید..."
                  className="flex-1 bg-slate-900 border border-slate-800/80 text-xs px-3.5 py-2.5 rounded-xl outline-none focus:ring-1 focus:ring-emerald-500/40 text-right text-white"
                />
                <button 
                  type="submit" 
                  disabled={ticketSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-slate-950 text-xs font-black px-5 py-2.5 rounded-xl transition flex items-center justify-center cursor-pointer shadow-md shadow-emerald-950/20"
                >
                  ارسال پیام
                </button>
              </form>
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed border-slate-850 rounded-2xl text-slate-500 text-xs font-sans bg-slate-950/30">
              لطفاً یکی از تیکت‌ها را از بخش بالا انتخاب کنید تا جزئیات مکالمه و راهنمایی هوش مصنوعی نمایش داده شود.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
