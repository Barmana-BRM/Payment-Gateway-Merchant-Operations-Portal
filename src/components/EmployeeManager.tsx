import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  ShieldCheck as CheckIcon, 
  Play, 
  TrendingUp, 
  Terminal,
  Activity,
  Cpu,
  User,
  Ban,
  CheckCircle2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Employee, AuditLog } from '../types';

interface EmployeeManagerProps {
  employees: Employee[];
  auditLogs: AuditLog[];
  onCreateEmployee: (name: string, email: string, role: 'Employee' | 'Supervisor', department: string) => Promise<boolean>;
  onToggleStatus: (employeeId: string, currentStatus: 'Active' | 'Suspended') => Promise<void>;
  onSimulateTamper: (employeeId: string, actionType: string) => Promise<void>;
}

export default function EmployeeManager({
  employees,
  auditLogs,
  onCreateEmployee,
  onToggleStatus,
  onSimulateTamper
}: EmployeeManagerProps) {
  // Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'Employee' | 'Supervisor'>('Employee');
  const [newDepartment, setNewDepartment] = useState('بخش مالی');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tampering Simulator State
  const [targetEmpId, setTargetEmpId] = useState('');
  const [tamperAction, setTamperAction] = useState('تغییر غیرمجاز موجودی صندوق پذیرندگان');

  const departmentsList = [
    { value: 'بخش مالی', label: 'بخش مالی (Finance)' },
    { value: 'بخش فنی', label: 'بخش فنی و امنیت (IT/Security)' },
    { value: 'بخش پشتیبانی', label: 'بخش پشتیبانی (Support)' },
    { value: 'بخش عملیات', label: 'بخش عملیات شبکه (Operations)' }
  ];

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;
    setIsSubmitting(true);
    const ok = await onCreateEmployee(newName, newEmail, newRole, newDepartment);
    setIsSubmitting(false);
    if (ok) {
      setNewName('');
      setNewEmail('');
      alert('پرسنل جدید با موفقیت به سازمان آرتاپی اضافه شد و اطلاعات حسابرسی آن ثبت گردید.');
    }
  };

  const handleTamperClick = async () => {
    if (!targetEmpId) {
      alert('لطفاً یک کارمند را برای شبیه‌سازی انتخاب کنید.');
      return;
    }
    const emp = employees.find(e => e.id === targetEmpId);
    if (emp?.status === 'Suspended') {
      alert('این پرسنل هم‌اکنون به دلیل تخلف تعلیق شده است و دسترسی فعال ندارد.');
      return;
    }
    
    if (window.confirm(`⚠️ شبیه‌سازی تخلف امنیتی توسط ${emp?.name}؟\nاین عملیات تلاش نامبرده برای "${tamperAction}" را شبیه‌سازی کرده و بلافاصله سیستم مانیتورینگ هوشمند را برای تعلیق فوری و خلع دسترسی فعال می‌کند.`)) {
      await onSimulateTamper(targetEmpId, tamperAction);
    }
  };

  // Recharts Data Transformation
  // Calculate employee count by department
  const deptStats = ['بخش مالی', 'بخش فنی', 'بخش پشتیبانی', 'بخش عملیات'].map(dept => {
    const total = employees.filter(e => e.department === dept).length;
    const active = employees.filter(e => e.department === dept && e.status === 'Active').length;
    const suspended = employees.filter(e => e.department === dept && e.status === 'Suspended').length;
    return {
      name: dept.replace('بخش ', ''),
      'تعداد پرسنل': total,
      'فعال': active,
      'تعلیق تخلف': suspended,
    };
  });

  // KPI calculations
  const totalStaff = employees.length;
  const totalSupervisors = employees.filter(e => e.role === 'Supervisor').length;
  const totalActive = employees.filter(e => e.status === 'Active').length;
  const totalSuspended = employees.filter(e => e.status === 'Suspended').length;

  const COLORS = ['#10b981', '#f43f5e', '#f59e0b', '#3b82f6'];

  return (
    <div className="flex flex-col gap-6" id="employee-manager-section">
      {/* Header */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-900/60">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" />
            مدیریت هوشمند کارمندان و سرپرستان آرتاپی
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            پایش یکپارچه پرسنل، انتساب سرپرستان بخش‌ها، مانیتورینگ بلادرنگ دسترسی‌ها و سیستم پایش هوشمند تخلفات
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-4 shadow-lg backdrop-blur-sm">
          <div className="flex justify-between items-start">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-xl text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">کل پرسنل</span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-white">{totalStaff}</span>
            <span className="text-xs text-slate-500 mr-2">نفر استخدام شده</span>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-4 shadow-lg backdrop-blur-sm">
          <div className="flex justify-between items-start">
            <div className="bg-cyan-500/10 border border-cyan-500/20 p-2 rounded-xl text-cyan-400">
              <User className="w-5 h-5" />
            </div>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">سرپرستان بخش</span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-white">{totalSupervisors}</span>
            <span className="text-xs text-slate-500 mr-2">مسئول دپارتمان</span>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-4 shadow-lg backdrop-blur-sm">
          <div className="flex justify-between items-start">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-xl text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">دسترسی فعال</span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-emerald-400">{totalActive}</span>
            <span className="text-xs text-slate-500 mr-2">دسترسی امن تایید‌شده</span>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-rose-950/40 rounded-2xl p-4 shadow-lg backdrop-blur-sm">
          <div className="flex justify-between items-start">
            <div className="bg-rose-500/10 border border-rose-500/20 p-2 rounded-xl text-rose-400">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <span className="text-[10px] bg-rose-950/20 text-rose-400 px-2 py-0.5 rounded-full">تعلیق شده</span>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-black text-rose-400">{totalSuspended}</span>
            <span className="text-xs text-slate-500 mr-2">به دلیل ممیزی تقلب</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Directory & Add / Simulator */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Org Directory & Visualization */}
        <div className="xl:col-span-2 flex flex-col gap-6">
          
          {/* Upgraded Visual Chart Panel */}
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-4.5 shadow-xl flex flex-col gap-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-900/60">
              <div>
                <h3 className="text-xs font-black text-slate-200">نمودار مانیتورینگ منابع انسانی و وضعیت ایمنی بخش‌ها</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">توزیع پرسنل فعال، کارمندان تعلیق شده و نمره ریسک ایمنی دپارتمانی</p>
              </div>
              <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Bar Chart - Staff Distribution */}
              <div className="lg:col-span-2 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-400">توزیع پرسنل و سطح نظارت دپارتمان‌ها</span>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deptStats} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" />
                      <XAxis dataKey="name" stroke="#475569" tick={{ fontSize: 9 }} />
                      <YAxis stroke="#475569" tick={{ fontSize: 9 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '12px', textAlign: 'right', direction: 'rtl' }} 
                        labelStyle={{ color: '#94a3b8', fontSize: '10px', fontWeight: 'bold' }}
                        itemStyle={{ fontSize: '10px', color: '#cbd5e1' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '9px', direction: 'rtl' }} />
                      <Bar name="کارکنان فعال (امن)" dataKey="فعال" fill="#10b981" stackId="a" barSize={32} />
                      <Bar name="تعلیق به علت تخلف" dataKey="تعلیق تخلف" fill="#f43f5e" stackId="a" barSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart / Donut Chart - Security Health Index */}
              <div className="lg:col-span-1 bg-slate-950/40 border border-slate-900 rounded-2xl p-3.5 flex flex-col items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 text-center w-full block">شاخص ریسک و ایمنی منابع انسانی</span>
                <div className="h-28 w-full flex items-center justify-center relative mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'بخش‌های ایمن', value: employees.filter(e => e.status === 'Active').length, color: '#10b981' },
                          { name: 'بخش‌های دارای تعلیق', value: employees.filter(e => e.status === 'Suspended').length, color: '#f43f5e' }
                        ]}
                        innerRadius={28}
                        outerRadius={40}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#f43f5e" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Speedometer center text */}
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-sm font-black text-white">
                      {totalStaff > 0 ? ((employees.filter(e => e.status === 'Active').length / totalStaff) * 100).toFixed(0) : 100}%
                    </span>
                    <span className="text-[8px] text-slate-500 font-bold">ضریب ایمنی</span>
                  </div>
                </div>

                <div className="w-full flex flex-col gap-1.5 mt-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> پرسنل پاک و ایمن
                    </span>
                    <span className="text-emerald-400 font-bold">{employees.filter(e => e.status === 'Active').length} نفر</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> تعلیق حفاظتی فعال
                    </span>
                    <span className="text-rose-400 font-bold">{employees.filter(e => e.status === 'Suspended').length} نفر</span>
                  </div>
                  <div className="h-[1px] bg-slate-900 my-1 w-full" />
                  <div className="flex justify-between items-center text-[9px] text-slate-500 font-bold">
                    <span>وضعیت بقای سایبری:</span>
                    <span className="text-emerald-500">پایدار و امن</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hierarchy Directory List */}
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-4.5 shadow-xl flex flex-col gap-4">
            <div>
              <h3 className="text-xs font-black text-slate-200">سلسله‌مراتب سازمانی و وضعیت دسترسی زنده پرسنل</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">تمام کارمندان و سرپرستان به طور مستقیم تحت نظارت عالیه مدیر کل قرار دارند</p>
            </div>

            {/* General Manager Card (Under GM oversight) */}
            <div className="bg-slate-950/80 border border-emerald-500/20 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 shadow-md">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/20 text-emerald-400 p-2 rounded-xl border border-emerald-500/30">
                  <Cpu className="w-5 h-5" />
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-white">علیرضا حسینی</span>
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-md font-bold">General Manager</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">a.hoseini@artapay.ir • مدیریت کل آرتاپی</span>
                </div>
              </div>
              <div className="text-left md:text-right">
                <span className="text-[9px] text-slate-500 block uppercase font-semibold">Live Oversight State</span>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5 justify-end">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  در حال نظارت عالیه و پایش تقلب
                </span>
              </div>
            </div>

            {/* Department Sections */}
            <div className="flex flex-col gap-4">
              {['بخش مالی', 'بخش فنی', 'بخش پشتیبانی', 'بخش عملیات'].map(dept => {
                const deptSuper = employees.find(e => e.department === dept && e.role === 'Supervisor');
                const deptStaff = employees.filter(e => e.department === dept && e.role === 'Employee');

                return (
                  <div key={dept} className="bg-slate-950/40 border border-slate-900 rounded-2xl p-3.5 flex flex-col gap-3">
                    {/* Dept Title & Supervisor */}
                    <div className="flex justify-between items-center pb-2 border-b border-slate-900/60">
                      <span className="text-xs font-black text-slate-300">{dept}</span>
                      {deptSuper ? (
                        <div className="flex items-center gap-2 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800">
                          <span className="text-[10px] text-slate-400">سرپرست بخش:</span>
                          <span className="text-[10.5px] font-black text-slate-100">{deptSuper.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${deptSuper.status === 'Active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                            {deptSuper.status === 'Active' ? 'فعال' : 'معلق'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[9.5px] text-amber-500 font-bold bg-amber-500/5 px-2 py-1 rounded-xl border border-amber-500/10">فاقد سرپرست منصوب‌شده</span>
                      )}
                    </div>

                    {/* Staff List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {/* Show Supervisor as part of listing as well */}
                      {deptSuper && (
                        <div className={`p-2.5 rounded-xl border flex justify-between items-center transition ${
                          deptSuper.status === 'Active' 
                            ? 'bg-slate-950/60 border-slate-900 hover:border-slate-800' 
                            : 'bg-rose-950/10 border-rose-500/20 shadow-md shadow-rose-950/10'
                        }`}>
                          <div className="text-right">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-200">{deptSuper.name}</span>
                              <span className="text-[8.5px] bg-emerald-500/10 text-emerald-400 px-1 py-0.2 rounded">سرپرست</span>
                            </div>
                            <span className="text-[9.5px] text-slate-500 font-mono truncate block max-w-[150px]">{deptSuper.email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[9.5px] text-slate-500 font-mono">{deptSuper.id}</span>
                            <button 
                              onClick={() => onToggleStatus(deptSuper.id, deptSuper.status)}
                              className={`p-1 rounded-lg transition ${
                                deptSuper.status === 'Active' 
                                  ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400' 
                                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400'
                              }`}
                              title={deptSuper.status === 'Active' ? 'تعلیق دسترسی سرپرست' : 'فعال‌سازی دسترسی'}
                            >
                              {deptSuper.status === 'Active' ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Standard Employees */}
                      {deptStaff.map(emp => (
                        <div key={emp.id} className={`p-2.5 rounded-xl border flex justify-between items-center transition ${
                          emp.status === 'Active' 
                            ? 'bg-slate-950/60 border-slate-900 hover:border-slate-800' 
                            : 'bg-rose-950/10 border-rose-500/20 shadow-md shadow-rose-950/10'
                        }`}>
                          <div className="text-right">
                            <span className="text-xs font-bold text-slate-200 block">{emp.name}</span>
                            <span className="text-[9.5px] text-slate-500 font-mono truncate block max-w-[150px]">{emp.email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[9.5px] text-slate-500 font-mono">{emp.id}</span>
                            <button 
                              onClick={() => onToggleStatus(emp.id, emp.status)}
                              className={`p-1 rounded-lg transition ${
                                emp.status === 'Active' 
                                  ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400' 
                                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400'
                              }`}
                              title={emp.status === 'Active' ? 'تعلیق دسترسی کارمند' : 'فعال‌سازی دسترسی'}
                            >
                              {emp.status === 'Active' ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>
                      ))}

                      {deptStaff.length === 0 && !deptSuper && (
                        <span className="text-[10px] text-slate-600 italic py-1 text-right col-span-2">هیچ پرسنلی در این دپارتمان ثبت نشده است.</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Create & Live Tamper Simulator */}
        <div className="flex flex-col gap-6">
          
          {/* Form: Add New Employee */}
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-4.5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-900/60">
              <UserPlus className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-black text-slate-200">افزودن همکار و تخصیص مسئولیت</h3>
            </div>
            
            <form onSubmit={handleAddEmployee} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 font-black">نام و نام خانوادگی</label>
                <input 
                  type="text" 
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="مثال: زهرا مرادی"
                  required
                  className="bg-slate-950 border border-slate-800/60 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50 text-right font-bold placeholder-slate-600"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 font-black">آدرس ایمیل پرسنلی</label>
                <input 
                  type="email" 
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  placeholder="z.moradi@artapay.ir"
                  required
                  className="bg-slate-950 border border-slate-800/60 px-3 py-2 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50 text-left font-mono placeholder-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-black">نقش در سازمان</label>
                  <select 
                    value={newRole}
                    onChange={e => setNewRole(e.target.value as any)}
                    className="bg-slate-950 border border-slate-800/60 px-2.5 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                  >
                    <option value="Employee">کارمند استاندارد</option>
                    <option value="Supervisor">سرپرست بخش</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400 font-black">دپارتمان مربوطه</label>
                  <select 
                    value={newDepartment}
                    onChange={e => setNewDepartment(e.target.value)}
                    className="bg-slate-950 border border-slate-800/60 px-2.5 py-2 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                  >
                    {departmentsList.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className="mt-2 w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-slate-950 font-black text-xs py-2.5 rounded-xl transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/20"
              >
                <UserPlus className="w-3.5 h-3.5" />
                ثبت پرسنل و شروع نظارت هوشمند
              </button>
            </form>
          </div>

          {/* Anti-Tamper & Fraud Simulator Action Block */}
          <div className="bg-slate-900/40 border border-rose-950/30 rounded-2xl p-4.5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 pb-1 border-b border-rose-950/30">
              <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
              <h3 className="text-xs font-black text-rose-400">شبیه‌ساز تخلفات داخلی و پایش تقلب</h3>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed text-right">
              از این ابزار ممیزی برای تست سیستم هوشمند اخطار و تعلیق فوری استفاده کنید. تلاش غیرمجاز پرسنل برای تغییر داده‌ها فوراً سبب لغو خودکار دسترسی و قطع اتصال درگاه می‌شود.
            </p>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 font-black">انتخاب پرسنل خاطی</label>
                <select 
                  value={targetEmpId}
                  onChange={e => setTargetEmpId(e.target.value)}
                  className="bg-slate-950 border border-slate-850 px-2.5 py-2 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-rose-500/50"
                >
                  <option value="">-- انتخاب یک همکار --</option>
                  {employees.filter(e => e.role !== 'GeneralManager' && e.status === 'Active').map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.department})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 font-black">انتخاب نوع دستکاری امنیتی</label>
                <select 
                  value={tamperAction}
                  onChange={e => setTamperAction(e.target.value)}
                  className="bg-slate-950 border border-slate-850 px-2.5 py-2 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-rose-500/50"
                >
                  <option value="تغییر غیرمجاز موجودی صندوق پذیرندگان">تغییر تراز مالی پذیرنده (دستکاری مالی)</option>
                  <option value="کپی‌برداری غیرقانونی از دیتابیس توکن‌های API">سرقت کلیدهای API وب‌هوک (دستکاری دیتابیس)</option>
                  <option value="ایجاد حواله تسویه پایا نامعتبر برای خود">واریز حواله مشکوک بدون تایید حسابرس</option>
                  <option value="تغییر آدرس آی‌پی لاگین سیستم به پروکسی خارجی">تخلف دسترسی خارجی (تغییر تنظیمات دسترسی)</option>
                </select>
              </div>

              <button 
                onClick={handleTamperClick}
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-black text-xs py-2.5 rounded-xl transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-rose-950/20"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                اجرای سناریوی شبیه‌سازی کلاهبرداری
              </button>
            </div>
          </div>

          {/* Audit Logs Ticker specifically for Employees/Security */}
          <div className="bg-slate-950 border border-slate-900 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-black uppercase">لاگ حسابرسی پرسنلی زنده</span>
              <Terminal className="w-3.5 h-3.5 text-slate-600" />
            </div>
            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
              {auditLogs.filter(log => log.type === 'Security' || log.type === 'Admin').slice(0, 5).map(log => (
                <div key={log.id} className="text-[9.5px] leading-relaxed border-b border-slate-900/60 pb-2 last:border-0">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className={`font-bold ${log.type === 'Security' ? 'text-rose-400' : 'text-cyan-400'}`}>{log.action}</span>
                    <span className="text-[8px] text-slate-600 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString('fa-IR')}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-1">{log.details}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
