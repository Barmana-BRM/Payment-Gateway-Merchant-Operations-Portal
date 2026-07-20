export interface Transaction {
  id: string;
  merchantId: string;
  amount: number;
  currency: 'IRR' | 'USD' | 'TOMAN';
  gateway: string;
  status: 'Success' | 'Failed' | 'Pending' | 'Fraud';
  timestamp: string;
  cardMask: string;
  customerEmail: string;
  description: string;
  riskScore: number;
  riskFactors: string[];
  ipAddress: string;
  location: string;
}

export interface Merchant {
  id: string;
  name: string;
  email: string;
  apiKey: string;
  webhookUrl: string;
  status: 'Active' | 'Suspended' | 'Pending';
  balance: number;
  settledBalance: number;
}

export interface Settlement {
  id: string;
  merchantId: string;
  amount: number;
  status: 'Pending' | 'Completed';
  bankAccount: string;
  timestamp: string;
}

export interface TicketReply {
  id: string;
  sender: 'Merchant' | 'Admin' | 'AI Support Co-Pilot';
  message: string;
  timestamp: string;
}

export interface Ticket {
  id: string;
  merchantId: string;
  subject: string;
  message: string;
  status: 'Open' | 'Resolved';
  timestamp: string;
  replies: TicketReply[];
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  type: 'Security' | 'Transaction' | 'System' | 'Admin';
  ipAddress: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: 'Employee' | 'Supervisor' | 'GeneralManager';
  department: string; // e.g. "بخش مالی", "بخش پشتیبانی", "بخش فنی"
  status: 'Active' | 'Suspended';
  joinDate: string;
  lastAction: string;
}

export interface SystemAlert {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  employeeId?: string;
  type: 'Security' | 'Warning' | 'Info';
  isRead: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface SystemConfig {
  maxSingleTxLimit: number;
  dailyRateLimit: number;
  antiFraudEnabled: boolean;
  autoSuspendEnabled: boolean;
  webhookRetries: number;
  companyTargetCardId: string;
}

export interface CompanyCard {
  id: string;
  bankName: string;
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv2: string;
  balance: number;
  status: 'Active' | 'Backup' | 'Inactive';
  colorTheme: 'blue' | 'gold' | 'emerald' | 'purple' | 'rose';
}

export interface ReconciliationRecord {
  id: string;
  systemTxId?: string;
  cardTxId?: string;
  amount: number;
  timestamp: string;
  status: 'Matched' | 'MissingDeposit' | 'BypassedLog';
  systemGateway?: string;
  cardBankName?: string;
  reconciledBy?: string;
}


