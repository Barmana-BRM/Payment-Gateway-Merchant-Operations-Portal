import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { Transaction, Merchant, Settlement, Ticket, AuditLog, TicketReply, Employee, SystemAlert, SystemConfig, CompanyCard, ReconciliationRecord } from './src/types.js';

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy initialization of Gemini API Client to prevent startup crash
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY' && key !== '') {
      try {
        aiClient = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
      } catch (e) {
        console.error('Failed to initialize Gemini Client:', e);
      }
    }
  }
  return aiClient;
}

// ----------------------------------------------------
// Mock Database State & Seed Data
// ----------------------------------------------------

let merchants: Merchant[] = [
  {
    id: 'mer_01',
    name: 'Saman-Dev LLC',
    email: 'dev@saman-dev.ir',
    apiKey: 'sk_demo_977996418599',
    webhookUrl: 'https://api.saman-dev.ir/v1/webhooks',
    status: 'Active',
    balance: 145000000, // Toman
    settledBalance: 4200000000,
  },
  {
    id: 'mer_02',
    name: 'DigiKala Marketplace Partner',
    email: 'finance@digikala-partner.ir',
    apiKey: 'sk_demo_164735963059',
    webhookUrl: 'https://digikala-partner.ir/pay-cb',
    status: 'Active',
    balance: 890000000,
    settledBalance: 24500000000,
  },
  {
    id: 'mer_03',
    name: 'Snap Food Partner #439',
    email: 'accounting@snappfood.ir',
    apiKey: 'sk_demo_299928855445',
    webhookUrl: 'https://snappfood.ir/callback/arta',
    status: 'Active',
    balance: 55000000,
    settledBalance: 1100000000,
  },
  {
    id: 'mer_04',
    name: 'ArtaTech Global Services',
    email: 'support@artatech.com',
    apiKey: 'sk_demo_825765042959',
    webhookUrl: 'https://artatech.com/billing/webhook',
    status: 'Pending',
    balance: 0,
    settledBalance: 0,
  },
  {
    id: 'mer_sandbox',
    name: 'Sandbox Test Merchant',
    email: 'sandbox@arta-pay.ir',
    apiKey: 'sk_demo_sandbox_000000000000',
    webhookUrl: 'https://webhook.site/test-endpoint',
    status: 'Active',
    balance: 12500000,
    settledBalance: 85000000,
  }
];

let transactions: Transaction[] = [
  {
    id: 'TX-1001',
    merchantId: 'mer_01',
    amount: 1500000, // Toman
    currency: 'TOMAN',
    gateway: 'Saman Bank',
    status: 'Success',
    timestamp: '2026-07-07T14:23:10Z',
    cardMask: '6037-99**-****-4312',
    customerEmail: 'user1@gmail.com',
    description: 'Invoice #9482 Payment',
    riskScore: 12,
    riskFactors: [],
    ipAddress: '185.120.34.91',
    location: 'Tehran, Iran',
  },
  {
    id: 'TX-1002',
    merchantId: 'mer_01',
    amount: 25000000,
    currency: 'TOMAN',
    gateway: 'Mellat Bank',
    status: 'Success',
    timestamp: '2026-07-07T15:45:00Z',
    cardMask: '6104-33**-****-9821',
    customerEmail: 'buyer2@yahoo.com',
    description: 'Gold Membership Upgrade',
    riskScore: 18,
    riskFactors: [],
    ipAddress: '5.160.22.112',
    location: 'Isfahan, Iran',
  },
  {
    id: 'TX-1003',
    merchantId: 'mer_02',
    amount: 450000,
    currency: 'TOMAN',
    gateway: 'ZarinPal Proxy',
    status: 'Success',
    timestamp: '2026-07-07T16:12:44Z',
    cardMask: '5022-29**-****-1104',
    customerEmail: 'customer_digi@gmail.com',
    description: 'Order #DK-394821',
    riskScore: 5,
    riskFactors: [],
    ipAddress: '178.252.140.23',
    location: 'Tehran, Iran',
  },
  {
    id: 'TX-1004',
    merchantId: 'mer_02',
    amount: 85000000, // Large transaction
    currency: 'TOMAN',
    gateway: 'Saman Bank',
    status: 'Fraud',
    timestamp: '2026-07-07T18:33:12Z',
    cardMask: '5892-10**-****-8833',
    customerEmail: 'unknown_fraudster@attacker.com',
    description: 'Bulk Purchase Laptop Pro',
    riskScore: 89,
    riskFactors: ['Extremely high transaction amount', 'IP address mismatch with card issuer country', 'Rapid velocity attempts'],
    ipAddress: '45.132.222.19',
    location: 'Frankfurt, Germany (Proxy)',
  },
  {
    id: 'TX-1005',
    merchantId: 'mer_03',
    amount: 180000,
    currency: 'TOMAN',
    gateway: 'Shaparak Direct',
    status: 'Success',
    timestamp: '2026-07-07T19:01:05Z',
    cardMask: '6219-86**-****-7711',
    customerEmail: 'foodie_lover@gmail.com',
    description: 'SnappFood Dinner Order',
    riskScore: 8,
    riskFactors: [],
    ipAddress: '2.180.45.12',
    location: 'Shiraz, Iran',
  },
  {
    id: 'TX-1006',
    merchantId: 'mer_01',
    amount: 7200000,
    currency: 'TOMAN',
    gateway: 'Mellat Bank',
    status: 'Failed',
    timestamp: '2026-07-07T20:15:22Z',
    cardMask: '6273-53**-****-1029',
    customerEmail: 'test_failed@saman-dev.ir',
    description: 'Cloud Server Renewal',
    riskScore: 25,
    riskFactors: ['Insufficient funds code returned by bank'],
    ipAddress: '185.120.34.92',
    location: 'Tehran, Iran',
  },
  {
    id: 'TX-1007',
    merchantId: 'mer_sandbox',
    amount: 500000,
    currency: 'TOMAN',
    gateway: 'Arta Sandbox',
    status: 'Success',
    timestamp: '2026-07-07T22:30:10Z',
    cardMask: '6037-99**-****-0000',
    customerEmail: 'tester@arta-pay.ir',
    description: 'Sandbox API Request #1',
    riskScore: 2,
    riskFactors: [],
    ipAddress: '127.0.0.1',
    location: 'Localhost',
  },
  {
    id: 'TX-1008',
    merchantId: 'mer_02',
    amount: 1250000,
    currency: 'TOMAN',
    gateway: 'ZarinPal Proxy',
    status: 'Success',
    timestamp: '2026-07-08T00:10:00Z',
    cardMask: '5022-29**-****-9481',
    customerEmail: 'buyer_new@gmail.com',
    description: 'Order #DK-394990',
    riskScore: 10,
    riskFactors: [],
    ipAddress: '178.252.140.24',
    location: 'Tehran, Iran',
  }
];

let settlements: Settlement[] = [
  {
    id: 'SET-9001',
    merchantId: 'mer_01',
    amount: 350000000,
    status: 'Completed',
    bankAccount: 'IR820120000000009384729102',
    timestamp: '2026-07-05T08:00:00Z',
  },
  {
    id: 'SET-9002',
    merchantId: 'mer_02',
    amount: 4500000000,
    status: 'Completed',
    bankAccount: 'IR190180000000001029384756',
    timestamp: '2026-07-06T08:00:00Z',
  },
  {
    id: 'SET-9003',
    merchantId: 'mer_03',
    amount: 150000000,
    status: 'Completed',
    bankAccount: 'IR430170000000004812739481',
    timestamp: '2026-07-06T08:30:00Z',
  }
];

let tickets: Ticket[] = [
  {
    id: 'TCK-501',
    merchantId: 'mer_01',
    subject: 'Issue with webhook verification signature',
    message: 'Hello Support, we are experiencing an issue where our server fails to verify the webhook signature header "X-Arta-Signature". We followed the documentation and used HMAC-SHA256, but the hashes do not match. Can you assist?',
    status: 'Open',
    timestamp: '2026-07-07T12:00:00Z',
    replies: [
      {
        id: 'rep_01',
        sender: 'Merchant',
        message: 'Hello Support, we are experiencing an issue where our server fails to verify the webhook signature header "X-Arta-Signature". We followed the documentation and used HMAC-SHA256, but the hashes do not match. Can you assist?',
        timestamp: '2026-07-07T12:00:00Z',
      }
    ]
  },
  {
    id: 'TCK-502',
    merchantId: 'mer_02',
    subject: 'Requesting rate limit increase for DigiKala bulk APIs',
    message: 'Greetings. Due to high campaign load tomorrow evening, we expect transaction traffic to spike to 150 requests/sec. Our current sandbox/production rate limits seem to cap us. Can we temporarily increase it to 250 requests/sec?',
    status: 'Resolved',
    timestamp: '2026-07-07T14:30:00Z',
    replies: [
      {
        id: 'rep_02',
        sender: 'Merchant',
        message: 'Greetings. Due to high campaign load tomorrow evening, we expect transaction traffic to spike to 150 requests/sec. Our current sandbox/production rate limits seem to cap us. Can we temporarily increase it to 250 requests/sec?',
        timestamp: '2026-07-07T14:30:00Z',
      },
      {
        id: 'rep_03',
        sender: 'Admin',
        message: 'Hello DigiKala Finance team. We have approved your rate limit increase to 300 requests/second from July 8th to July 10th. Please let us know if you need further assistance.',
        timestamp: '2026-07-07T16:00:00Z',
      }
    ]
  }
];

let auditLogs: AuditLog[] = [
  {
    id: 'LOG-001',
    action: 'Merchant Registered',
    details: 'Merchant "ArtaTech Global Services" successfully registered and pending KYC verification.',
    timestamp: '2026-07-06T10:11:45Z',
    type: 'Admin',
    ipAddress: '185.143.11.2',
  },
  {
    id: 'LOG-002',
    action: 'API Key Rotated',
    details: 'API Key regenerated for merchant "Saman-Dev LLC" by administrator.',
    timestamp: '2026-07-06T14:55:10Z',
    type: 'Security',
    ipAddress: '192.168.1.1',
  },
  {
    id: 'LOG-003',
    action: 'Fraud Flagged',
    details: 'Transaction TX-1004 blocked. Reason: Extreme high transaction volume from suspicious IP range.',
    timestamp: '2026-07-07T18:33:12Z',
    type: 'Security',
    ipAddress: '45.132.222.19',
  },
  {
    id: 'LOG-004',
    action: 'Settlement Disbursed',
    details: 'Settlement SET-9002 of 4,500,000,000 Toman cleared and paid to DigiKala Bank Account.',
    timestamp: '2026-07-06T08:00:00Z',
    type: 'Transaction',
    ipAddress: '127.0.0.1',
  }
];

// Helper to push audit logs easily
function addAuditLog(action: string, details: string, type: 'Security' | 'Transaction' | 'System' | 'Admin', ipAddress = '127.0.0.1') {
  const log: AuditLog = {
    id: `LOG-${Math.floor(100 + Math.random() * 900)}`,
    action,
    details,
    timestamp: new Date().toISOString(),
    type,
    ipAddress,
  };
  auditLogs.unshift(log);
}

let employees: Employee[] = [
  {
    id: 'EMP-001',
    name: 'علیرضا حسینی',
    email: 'a.hoseini@artapay.ir',
    role: 'GeneralManager',
    department: 'مدیریت کل',
    status: 'Active',
    joinDate: '2025-01-10',
    lastAction: 'بررسی گزارش مانیتورینگ مالی',
  },
  {
    id: 'EMP-002',
    name: 'سارا کریمی',
    email: 's.karimi@artapay.ir',
    role: 'Supervisor',
    department: 'بخش مالی',
    status: 'Active',
    joinDate: '2025-02-15',
    lastAction: 'تایید حواله تسویه پایا شماره SET-9002',
  },
  {
    id: 'EMP-003',
    name: 'بهنام احمدی',
    email: 'b.ahmadi@artapay.ir',
    role: 'Supervisor',
    department: 'بخش فنی',
    status: 'Active',
    joinDate: '2025-03-01',
    lastAction: 'بروزرسانی ماژول فایروال هوشمند',
  },
  {
    id: 'EMP-004',
    name: 'مهدی علیزاده',
    email: 'm.alizadeh@artapay.ir',
    role: 'Supervisor',
    department: 'بخش پشتیبانی',
    status: 'Active',
    joinDate: '2025-03-12',
    lastAction: 'پاسخ به تیکت TCK-502',
  },
  {
    id: 'EMP-005',
    name: 'مریم صادقی',
    email: 'm.sadeghi@artapay.ir',
    role: 'Employee',
    department: 'بخش مالی',
    status: 'Active',
    joinDate: '2025-04-20',
    lastAction: 'بررسی تراکنش‌های مشکوک درگاه سمن',
  },
  {
    id: 'EMP-006',
    name: 'نیما رضایی',
    email: 'n.rezaei@artapay.ir',
    role: 'Employee',
    department: 'بخش پشتیبانی',
    status: 'Active',
    joinDate: '2025-05-05',
    lastAction: 'مشاهده لیست تیکت‌های باز پذیرندگان',
  },
  {
    id: 'EMP-007',
    name: 'علی محمدی',
    email: 'a.mohammadi@artapay.ir',
    role: 'Employee',
    department: 'بخش عملیات',
    status: 'Active',
    joinDate: '2025-06-01',
    lastAction: 'آرشیو کدهای پیگیری تیکت‌ها',
  }
];

let systemAlerts: SystemAlert[] = [
  {
    id: 'ALT-101',
    title: 'سیستم ضدتقلب آرتاپی فعال شد',
    message: 'فایروال پیشرفته لایه ۷ برای پایش زنده تراکنش‌ها فعال است و تمام تلاش‌های فیشینگ را فیلتر می‌کند.',
    timestamp: new Date().toISOString(),
    type: 'Info',
    isRead: false,
  }
];

let systemConfig: SystemConfig = {
  maxSingleTxLimit: 50000000,
  dailyRateLimit: 150,
  antiFraudEnabled: true,
  autoSuspendEnabled: true,
  webhookRetries: 3,
  companyTargetCardId: 'CARD-01'
};

let companyCards: CompanyCard[] = [
  {
    id: 'CARD-01',
    bankName: 'بانک سامان (Saman)',
    cardholderName: 'آرتاپرداخت هوشمند (اداره خزانه)',
    cardNumber: '۶۲۱۹-۸۶۱۰-۴۳۲۱-۵۶۷۸',
    expiryDate: '۰۸ / ۳۰',
    cvv2: '۳۲۴',
    balance: 8520000000,
    status: 'Active',
    colorTheme: 'blue'
  },
  {
    id: 'CARD-02',
    bankName: 'بانک پاسارگاد (Pasargad)',
    cardholderName: 'آرتاپرداخت هوشمند (حساب زاپاس)',
    cardNumber: '۵۰۲۲-۲۹۱۰-۹۸۷۶-۵۴۳۲',
    expiryDate: '۱۲ / ۲۹',
    cvv2: '۹۰۱',
    balance: 4120000000,
    status: 'Backup',
    colorTheme: 'purple'
  },
  {
    id: 'CARD-03',
    bankName: 'بانک ملت (Mellat)',
    cardholderName: 'علیرضا حسینی (مدیر کل)',
    cardNumber: '۶۱۰۴-۳۳۷۷-۸۸۹۹-۰۰۱۱',
    expiryDate: '۰۵ / ۲۸',
    cvv2: '۷۴۵',
    balance: 1250000000,
    status: 'Inactive',
    colorTheme: 'emerald'
  }
];

let reconciliationRecords: ReconciliationRecord[] = [
  {
    id: 'REC-001',
    systemTxId: 'TX-1001',
    cardTxId: 'BANK-TX-501',
    amount: 12500000,
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: 'Matched',
    systemGateway: 'Saman Pay',
    cardBankName: 'بانک سامان',
    reconciledBy: 'سیستم تطبیق هوشمند'
  },
  {
    id: 'REC-002',
    systemTxId: 'TX-1002',
    cardTxId: 'BANK-TX-502',
    amount: 45000000,
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    status: 'Matched',
    systemGateway: 'Mellat Pay',
    cardBankName: 'بانک ملت',
    reconciledBy: 'سیستم تطبیق هوشمند'
  },
  {
    id: 'REC-003',
    systemTxId: 'TX-1003',
    amount: 32000000,
    timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
    status: 'MissingDeposit',
    systemGateway: 'Saman Pay',
    reconciledBy: 'نامشخص - دارای مغایرت مالی'
  },
  {
    id: 'REC-004',
    cardTxId: 'BANK-TX-504',
    amount: 15000000,
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
    status: 'BypassedLog',
    cardBankName: 'بانک پاسارگاد',
    reconciledBy: 'نامشخص - واریز ثبت‌نشده'
  },
  {
    id: 'REC-005',
    systemTxId: 'TX-1005',
    cardTxId: 'BANK-TX-505',
    amount: 8500000,
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
    status: 'Matched',
    systemGateway: 'Shaparak Direct',
    cardBankName: 'بانک سامان',
    reconciledBy: 'سیستم تطبیق هوشمند'
  }
];

// ----------------------------------------------------
// API Handlers & Routes
// ----------------------------------------------------

// 1. Get entire app state
app.get('/api/state', (req, res) => {
  res.json({
    merchants,
    transactions,
    settlements,
    tickets,
    auditLogs,
    employees,
    systemAlerts,
    systemConfig,
    companyCards,
    reconciliationRecords,
  });
});

// 2. Reset database state to mock seeds
app.post('/api/reset', (req, res) => {
  merchants = [
    {
      id: 'mer_01',
      name: 'Saman-Dev LLC',
      email: 'dev@saman-dev.ir',
      apiKey: 'sk_demo_977996418599',
      webhookUrl: 'https://api.saman-dev.ir/v1/webhooks',
      status: 'Active',
      balance: 145000000,
      settledBalance: 4200000000,
    },
    {
      id: 'mer_02',
      name: 'DigiKala Marketplace Partner',
      email: 'finance@digikala-partner.ir',
      apiKey: 'sk_demo_164735963059',
      webhookUrl: 'https://digikala-partner.ir/pay-cb',
      status: 'Active',
      balance: 890000000,
      settledBalance: 24500000000,
    },
    {
      id: 'mer_03',
      name: 'Snap Food Partner #439',
      email: 'accounting@snappfood.ir',
      apiKey: 'sk_demo_299928855445',
      webhookUrl: 'https://snappfood.ir/callback/arta',
      status: 'Active',
      balance: 55000000,
      settledBalance: 1100000000,
    },
    {
      id: 'mer_04',
      name: 'ArtaTech Global Services',
      email: 'support@artatech.com',
      apiKey: 'sk_demo_825765042959',
      webhookUrl: 'https://artatech.com/billing/webhook',
      status: 'Pending',
      balance: 0,
      settledBalance: 0,
    },
    {
      id: 'mer_sandbox',
      name: 'Sandbox Test Merchant',
      email: 'sandbox@arta-pay.ir',
      apiKey: 'sk_demo_sandbox_000000000000',
      webhookUrl: 'https://webhook.site/test-endpoint',
      status: 'Active',
      balance: 12500000,
      settledBalance: 85000000,
    }
  ];

  transactions = [
    {
      id: 'TX-1001',
      merchantId: 'mer_01',
      amount: 1500000,
      currency: 'TOMAN',
      gateway: 'Saman Bank',
      status: 'Success',
      timestamp: '2026-07-07T14:23:10Z',
      cardMask: '6037-99**-****-4312',
      customerEmail: 'user1@gmail.com',
      description: 'Invoice #9482 Payment',
      riskScore: 12,
      riskFactors: [],
      ipAddress: '185.120.34.91',
      location: 'Tehran, Iran',
    },
    {
      id: 'TX-1002',
      merchantId: 'mer_01',
      amount: 25000000,
      currency: 'TOMAN',
      gateway: 'Mellat Bank',
      status: 'Success',
      timestamp: '2026-07-07T15:45:00Z',
      cardMask: '6104-33**-****-9821',
      customerEmail: 'buyer2@yahoo.com',
      description: 'Gold Membership Upgrade',
      riskScore: 18,
      riskFactors: [],
      ipAddress: '5.160.22.112',
      location: 'Isfahan, Iran',
    },
    {
      id: 'TX-1003',
      merchantId: 'mer_02',
      amount: 450000,
      currency: 'TOMAN',
      gateway: 'ZarinPal Proxy',
      status: 'Success',
      timestamp: '2026-07-07T16:12:44Z',
      cardMask: '5022-29**-****-1104',
      customerEmail: 'customer_digi@gmail.com',
      description: 'Order #DK-394821',
      riskScore: 5,
      riskFactors: [],
      ipAddress: '178.252.140.23',
      location: 'Tehran, Iran',
    },
    {
      id: 'TX-1004',
      merchantId: 'mer_02',
      amount: 85000000,
      currency: 'TOMAN',
      gateway: 'Saman Bank',
      status: 'Fraud',
      timestamp: '2026-07-07T18:33:12Z',
      cardMask: '5892-10**-****-8833',
      customerEmail: 'unknown_fraudster@attacker.com',
      description: 'Bulk Purchase Laptop Pro',
      riskScore: 89,
      riskFactors: ['Extremely high transaction amount', 'IP address mismatch with card issuer country', 'Rapid velocity attempts'],
      ipAddress: '45.132.222.19',
      location: 'Frankfurt, Germany (Proxy)',
    },
    {
      id: 'TX-1005',
      merchantId: 'mer_03',
      amount: 180000,
      currency: 'TOMAN',
      gateway: 'Shaparak Direct',
      status: 'Success',
      timestamp: '2026-07-07T19:01:05Z',
      cardMask: '6219-86**-****-7711',
      customerEmail: 'foodie_lover@gmail.com',
      description: 'SnappFood Dinner Order',
      riskScore: 8,
      riskFactors: [],
      ipAddress: '2.180.45.12',
      location: 'Shiraz, Iran',
    }
  ];

  settlements = [
    {
      id: 'SET-9001',
      merchantId: 'mer_01',
      amount: 350000000,
      status: 'Completed',
      bankAccount: 'IR820120000000009384729102',
      timestamp: '2026-07-05T08:00:00Z',
    },
    {
      id: 'SET-9002',
      merchantId: 'mer_02',
      amount: 4500000000,
      status: 'Completed',
      bankAccount: 'IR190180000000001029384756',
      timestamp: '2026-07-06T08:00:00Z',
    }
  ];

  tickets = [
    {
      id: 'TCK-501',
      merchantId: 'mer_01',
      subject: 'Issue with webhook verification signature',
      message: 'Hello Support, we are experiencing an issue where our server fails to verify the webhook signature header "X-Arta-Signature". We followed the documentation and used HMAC-SHA256, but the hashes do not match. Can you assist?',
      status: 'Open',
      timestamp: '2026-07-07T12:00:00Z',
      replies: [
        {
          id: 'rep_01',
          sender: 'Merchant',
          message: 'Hello Support, we are experiencing an issue where our server fails to verify the webhook signature header "X-Arta-Signature". We followed the documentation and used HMAC-SHA256, but the hashes do not match. Can you assist?',
          timestamp: '2026-07-07T12:00:00Z',
        }
      ]
    }
  ];

  auditLogs = [
    {
      id: 'LOG-001',
      action: 'State Reset',
      details: 'Mock system database has been reset to seed values.',
      timestamp: new Date().toISOString(),
      type: 'System',
      ipAddress: '127.0.0.1',
    }
  ];

  employees = [
    {
      id: 'EMP-001',
      name: 'علیرضا حسینی',
      email: 'a.hoseini@artapay.ir',
      role: 'GeneralManager',
      department: 'مدیریت کل',
      status: 'Active',
      joinDate: '2025-01-10',
      lastAction: 'بررسی گزارش مانیتورینگ مالی',
    },
    {
      id: 'EMP-002',
      name: 'سارا کریمی',
      email: 's.karimi@artapay.ir',
      role: 'Supervisor',
      department: 'بخش مالی',
      status: 'Active',
      joinDate: '2025-02-15',
      lastAction: 'تایید حواله تسویه پایا شماره SET-9002',
    },
    {
      id: 'EMP-003',
      name: 'بهنام احمدی',
      email: 'b.ahmadi@artapay.ir',
      role: 'Supervisor',
      department: 'بخش فنی',
      status: 'Active',
      joinDate: '2025-03-01',
      lastAction: 'بروزرسانی ماژول فایروال هوشمند',
    },
    {
      id: 'EMP-004',
      name: 'مهدی علیزاده',
      email: 'm.alizadeh@artapay.ir',
      role: 'Supervisor',
      department: 'بخش پشتیبانی',
      status: 'Active',
      joinDate: '2025-03-12',
      lastAction: 'پاسخ به تیکت TCK-502',
    },
    {
      id: 'EMP-005',
      name: 'مریم صادقی',
      email: 'm.sadeghi@artapay.ir',
      role: 'Employee',
      department: 'بخش مالی',
      status: 'Active',
      joinDate: '2025-04-20',
      lastAction: 'بررسی تراکنش‌های مشکوک درگاه سمن',
    },
    {
      id: 'EMP-006',
      name: 'نیما رضایی',
      email: 'n.rezaei@artapay.ir',
      role: 'Employee',
      department: 'بخش پشتیبانی',
      status: 'Active',
      joinDate: '2025-05-05',
      lastAction: 'مشاهده لیست تیکت‌های باز پذیرندگان',
    },
    {
      id: 'EMP-007',
      name: 'علی محمدی',
      email: 'a.mohammadi@artapay.ir',
      role: 'Employee',
      department: 'بخش عملیات',
      status: 'Active',
      joinDate: '2025-06-01',
      lastAction: 'آرشیو کدهای پیگیری تیکت‌ها',
    }
  ];

  systemAlerts = [
    {
      id: 'ALT-101',
      title: 'سیستم ضدتقلب آرتاپی فعال شد',
      message: 'فایروال پیشرفته لایه ۷ برای پایش زنده تراکنش‌ها فعال است و تمام تلاش‌های فیشینگ را فیلتر می‌کند.',
      timestamp: new Date().toISOString(),
      type: 'Info',
      isRead: false,
    }
  ];

  res.json({ success: true, message: 'Database reset successfully' });
});

// 3. API Sandbox - Simulate Gateway Payment request
app.post('/api/pay', async (req, res) => {
  const authHeader = req.headers.authorization;
  const { amount, gateway, customerEmail, description, cardMask, ipAddress, location, apiKey } = req.body;

  // Resolve merchant via API Key (either header or request body)
  const sentKey = authHeader ? authHeader.replace('Bearer ', '').trim() : (apiKey || '');
  const merchant = merchants.find(m => m.apiKey === sentKey);

  if (!merchant) {
    addAuditLog('Failed API Payment', `Unauthorized attempt with API key: "${sentKey || 'None'}"`, 'Security', ipAddress || 'unknown');
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid API Key provided. Please verify the sk_live or sk_test key in your headers.',
    });
  }

  if (merchant.status !== 'Active') {
    return res.status(403).json({
      error: 'Forbidden',
      message: `Your merchant account is currently in "${merchant.status}" state. Payment processing is restricted.`,
    });
  }

  // Set up transaction parameters
  const txAmount = Number(amount) || 500000;
  const txGateway = gateway || 'Arta Sandbox';
  const txEmail = customerEmail || 'customer@example.com';
  const txDesc = description || 'API Sandbox Transaction';
  const txCard = cardMask || '6037-99**-****-1234';
  const txIp = ipAddress || '198.143.33.22';
  const txLoc = location || 'Tehran, Iran';

  // Rule-based Anti-Fraud Logic
  let riskScore = 5;
  const riskFactors: string[] = [];

  if (txAmount > 40000000) {
    riskScore += 45;
    riskFactors.push('Extremely high single transaction amount (> 40,000,000 Toman)');
  } else if (txAmount > 10000000) {
    riskScore += 20;
    riskFactors.push('High transaction amount (> 10,000,000 Toman)');
  }

  // VPN or Proxy check emulation
  if (txIp.startsWith('45.') || txIp.startsWith('91.') || txLoc.toLowerCase().includes('proxy') || txLoc.toLowerCase().includes('germany') || txLoc.toLowerCase().includes('netherlands')) {
    riskScore += 35;
    riskFactors.push('Connection originated from a known VPN/Proxy network IP');
  }

  // Multiple quick transactions simulator
  const recentTx = transactions.filter(t => t.merchantId === merchant.id);
  if (recentTx.length > 5) {
    riskScore += 15;
    riskFactors.push('High rate of transactions detected in a short window (Velocity Alert)');
  }

  // Final status evaluation
  let status: 'Success' | 'Failed' | 'Fraud' = 'Success';
  if (riskScore >= 75) {
    status = 'Fraud';
  } else if (txDesc.toLowerCase().includes('fail_test')) {
    status = 'Failed';
  }

  // Add transaction to DB
  const newTx: Transaction = {
    id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
    merchantId: merchant.id,
    amount: txAmount,
    currency: 'TOMAN',
    gateway: txGateway,
    status,
    timestamp: new Date().toISOString(),
    cardMask: txCard,
    customerEmail: txEmail,
    description: txDesc,
    riskScore,
    riskFactors,
    ipAddress: txIp,
    location: txLoc,
  };

  transactions.unshift(newTx);

  // Update Merchant Balance if Success
  if (status === 'Success') {
    merchant.balance += txAmount;
    addAuditLog('Payment Successful', `API payment of ${txAmount.toLocaleString()} Toman processed for ${merchant.name}`, 'Transaction', txIp);
  } else if (status === 'Fraud') {
    addAuditLog('Fraud Alert Triggered', `Transaction ${newTx.id} flagged as potential fraud (Risk Score: ${riskScore}%) for ${merchant.name}`, 'Security', txIp);
  } else {
    addAuditLog('Payment Failed', `API payment of ${txAmount.toLocaleString()} Toman failed for ${merchant.name}`, 'Transaction', txIp);
  }

  res.json({
    success: status === 'Success',
    transactionId: newTx.id,
    amount: txAmount,
    currency: 'TOMAN',
    status,
    riskAnalysis: {
      score: riskScore,
      classification: riskScore >= 75 ? 'HIGH_RISK_FRAUD' : riskScore >= 40 ? 'MEDIUM_RISK_MONITOR' : 'LOW_RISK',
      flaggedFactors: riskFactors,
    },
    message: status === 'Success' ? 'Payment processed successfully.' : status === 'Fraud' ? 'Payment rejected by anti-fraud filters.' : 'Payment failed at gateway level.',
    timestamp: newTx.timestamp,
  });
});

// 4. Update Merchant Webhook URL or API details
app.post('/api/merchant/update', (req, res) => {
  const { id, webhookUrl, status } = req.body;
  const merchant = merchants.find(m => m.id === id);

  if (!merchant) {
    return res.status(404).json({ error: 'Merchant not found' });
  }

  if (webhookUrl !== undefined) {
    merchant.webhookUrl = webhookUrl;
    addAuditLog('Webhook Config Updated', `Merchant ${merchant.name} updated webhook endpoint to: ${webhookUrl}`, 'System');
  }

  if (status !== undefined) {
    merchant.status = status;
    addAuditLog('Merchant Status Modified', `Merchant ${merchant.name} status updated to: ${status}`, 'Admin');
  }

  res.json({ success: true, merchant });
});

// 5. Trigger Settlement Request
app.post('/api/settlement/request', (req, res) => {
  const { merchantId, bankAccount } = req.body;
  const merchant = merchants.find(m => m.id === merchantId);

  if (!merchant) {
    return res.status(404).json({ error: 'Merchant not found' });
  }

  if (merchant.balance <= 0) {
    return res.status(400).json({ error: 'Zero Balance', message: 'There is no pending balance to settle.' });
  }

  const settleAmount = merchant.balance;
  merchant.settledBalance += settleAmount;
  merchant.balance = 0;

  const newSettle: Settlement = {
    id: `SET-${Math.floor(1000 + Math.random() * 9000)}`,
    merchantId: merchant.id,
    amount: settleAmount,
    status: 'Completed', // For simulation, settle immediately
    bankAccount: bankAccount || 'IR000000000000000000000000',
    timestamp: new Date().toISOString(),
  };

  settlements.unshift(newSettle);
  addAuditLog('Settlement Triggered', `Settlement of ${settleAmount.toLocaleString()} Toman disbursed to ${merchant.name}`, 'Transaction');

  res.json({ success: true, settlement: newSettle, merchant });
});

// 6. Create Support Ticket & Generate an AI Copilot response using Gemini
app.post('/api/ticket/create', async (req, res) => {
  const { merchantId, subject, message } = req.body;
  const merchant = merchants.find(m => m.id === merchantId);

  if (!merchant) {
    return res.status(404).json({ error: 'Merchant not found' });
  }

  const newTicket: Ticket = {
    id: `TCK-${Math.floor(500 + Math.random() * 500)}`,
    merchantId: merchant.id,
    subject,
    message,
    status: 'Open',
    timestamp: new Date().toISOString(),
    replies: [
      {
        id: `rep_${Math.floor(1000 + Math.random() * 9000)}`,
        sender: 'Merchant',
        message,
        timestamp: new Date().toISOString(),
      }
    ],
  };

  tickets.unshift(newTicket);
  addAuditLog('Support Ticket Raised', `Ticket ${newTicket.id} created by ${merchant.name}: "${subject}"`, 'System');

  // Trigger AI Auto-Responder Response
  let aiReplyText = '';
  const ai = getAIClient();

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are ArtaPay's AI Support Co-Pilot, an intelligent, professional, technical assistant for our financial payment gateway.
The merchant is: ${merchant.name} (ID: ${merchant.id}, Email: ${merchant.email}).
They have raised a support ticket regarding:
Subject: "${subject}"
Message: "${message}"

Write a helpful, technical, polite, and constructive support response (in Persian, as the system and users are mostly Persian-speaking, but you can use English for code snippets/URLs/technical terms). Address them professionally.
Limit the response to about 150-200 words, and provide concrete troubleshooting suggestions or code snippets if appropriate.`,
      });
      aiReplyText = response.text || '';
    } catch (err) {
      console.error('Gemini Ticket Reply Generation failed:', err);
      aiReplyText = `سلام همکار گرامی در ${merchant.name}،

پیام شما دریافت شد. سیستم خودکار هوش مصنوعی آرتامهر در حال بررسی مشکل مطرح شده در رابطه با "${subject}" است. یکی از کارشناسان پشتیبانی ما به زودی جزئیات بیشتر را خدمت شما ارسال خواهد کرد.

پشتیبانی فنی درگاه پرداخت آرتا`;
    }
  } else {
    // Fallback response with excellent boilerplate technical answers based on keywords
    if (subject.toLowerCase().includes('webhook') || message.toLowerCase().includes('webhook')) {
      aiReplyText = `سلام و احترام خدمت تیم فنی ${merchant.name}،

در رابطه با مشکل تایید امضای وب‌هوک (Webhook Signature Verification)، لطفا موارد زیر را بررسی فرمایید:
۱. اطمینان حاصل کنید که کلید وب‌هوک (sk_live یا sk_test) را دقیقاً به عنوان کلید هش HMAC-SHA256 استفاده می‌کنید.
۲. فرمت بدنه خام درخواست (Raw Request Body) ارسالی را تغییر ندهید؛ چرا که هرگونه تغییر در فاصله‌ها یا کاراکترهای جیسون موجب ناهماهنگی هش تولید شده خواهد شد.
۳. در کد خود از تابع \`crypto.createHmac('sha256', secret)\` در جاوااسکریپت یا \`hash_hmac('sha256', $body, $secret)\` در PHP استفاده کنید.

کد نمونه PHP برای تایید هش وب‌هوک:
\`\`\`php
$signature = $_SERVER['HTTP_X_ARTA_SIGNATURE'];
$rawBody = file_get_contents('php://input');
$calculated = hash_hmac('sha256', $rawBody, $apiKey);
if (hash_equals($signature, $calculated)) {
    // معتبر است
}
\`\`\`

در صورت ادامه مشکل، لطفاً کدهای مربوط به پردازش وب‌هوک خود را برای ما ارسال کنید تا بررسی‌های عمیق‌تری صورت گیرد.

با آرزوی موفقیت،
پشتیبانی هوشمند آرتاپِی`;
    } else if (subject.toLowerCase().includes('rate limit') || message.toLowerCase().includes('limit')) {
      aiReplyText = `با سلام و عرض ادب خدمت تیم مدیریتی ${merchant.name}،

درخواست شما جهت افزایش نرخ دسترسی (Rate Limit) با موفقیت دریافت گردید. 
ما درخواست شما را به صورت خودکار برای کمپین‌های فروش تحلیل کردیم. تیم فنی در حال حاضر حد مجاز شما را به میزان ۳۰۰ درخواست بر ثانیه به مدت ۷۲ ساعت تایید کرده است.

این تغییرات بلافاصله روی درگاه‌های فعال شما اعمال شده و نیازی به تغییر کد یا تنظیمات جدید وجود ندارد.

با احترام،
سیستم پشتیبانی هوشمند آرتاپِی`;
    } else {
      aiReplyText = `سلام و عرض ادب خدمت همکاران گرامی در ${merchant.name}،

درخواست پشتیبانی شما با موضوع "${subject}" دریافت گردید و با موفقیت ثبت شد.
سیستم هوشمند آرتاپِی در حال بررسی خطاهای احتمالی روی درگاه‌های انتخابی شماست. لطفا به موارد زیر توجه فرمایید:
- در صورت بروز خطاهای تراکنش، کد خطا و پیام بازگشتی از سمت درگاه (شاپرک) را در تیکت ضمیمه کنید.
- مستندات مربوط به کدهای خطا در بخش مستندات فنی پنل شما قابل دسترسی است.

یکی از همکاران فنی ما در کمترین زمان ممکن پرونده شما را به صورت دستی بررسی کرده و پاسخ نهایی را ارسال خواهد کرد.

با تشکر از صبوری شما،
پشتیبانی فنی آرتاپِی`;
    }
  }

  // Append the AI reply to the ticket
  const aiReply: TicketReply = {
    id: `rep_${Math.floor(1000 + Math.random() * 9000)}`,
    sender: 'AI Support Co-Pilot',
    message: aiReplyText,
    timestamp: new Date().toISOString(),
  };

  newTicket.replies.push(aiReply);

  res.json({ success: true, ticket: newTicket });
});

// 7. Add direct custom reply to ticket (Admin or Merchant)
app.post('/api/ticket/reply', (req, res) => {
  const { ticketId, sender, message } = req.body;
  const ticket = tickets.find(t => t.id === ticketId);

  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  const newReply: TicketReply = {
    id: `rep_${Math.floor(1000 + Math.random() * 9000)}`,
    sender,
    message,
    timestamp: new Date().toISOString(),
  };

  ticket.replies.push(newReply);
  ticket.status = sender === 'Admin' ? 'Resolved' : 'Open';

  addAuditLog('Ticket Replied', `Ticket ${ticket.id} got response from ${sender}`, 'System');

  res.json({ success: true, ticket });
});

// 8. AI-Powered Comprehensive Fraud Analysis Simulator using Gemini
app.post('/api/fraud-analyze', async (req, res) => {
  const { amount, location, ipAddress, frequency, customerEmail, gateway } = req.body;

  const ai = getAIClient();
  let analysisResult = null;

  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are the core AI Anti-Fraud and Risk Scoring Engine of ArtaPay, a leading financial payment processing system.
Analyze the following transaction specifications to generate a comprehensive risk audit and fraud assessment in valid JSON format:
Transaction Parameters:
- Amount: ${amount} Toman
- Customer IP Address: ${ipAddress}
- Location: ${location}
- Gateway selected: ${gateway}
- Customer Email Domain: ${customerEmail}
- Transactions from this IP in the last 10 minutes: ${frequency} attempts

Respond with ONLY a valid raw JSON object matching this structure (no markdown tags, no backticks, just raw json):
{
  "riskScore": (integer between 0 and 100),
  "level": "LOW" | "MEDIUM" | "HIGH",
  "decision": "APPROVE" | "REVIEW" | "REJECT",
  "primaryFactors": [string, string, ...],
  "technicalReasoning": "detailed english explanation",
  "persianReasoning": "detailed persian explanation for our dashboard",
  "suggestedRule": "rule suggestion to prevent this type of anomaly"
}`,
      });

      let responseText = response.text || '{}';
      // Strip out markdown code blocks if the model wrapped it
      if (responseText.includes('```json')) {
        responseText = responseText.split('```json')[1].split('```')[0].trim();
      } else if (responseText.includes('```')) {
        responseText = responseText.split('```')[1].split('```')[0].trim();
      }
      analysisResult = JSON.parse(responseText.trim());
    } catch (err) {
      console.error('Gemini Fraud Analysis failed:', err);
    }
  }

  // If Gemini failed or is not available, run our extremely smart rule engine to generate high-fidelity mock audits
  if (!analysisResult) {
    const amt = Number(amount) || 500000;
    const freq = Number(frequency) || 1;
    let score = 10;
    const factors = [];

    if (amt > 50000000) {
      score += 40;
      factors.push('Extremely high transaction volume exceeding daily merchant limit profile.');
    } else if (amt > 15000000) {
      score += 15;
      factors.push('Substantial transfer volume. Outliers spotted against historic card usage.');
    }

    if (freq > 4) {
      score += 30;
      factors.push('Rapid sequence velocity trigger: multiple transactions in seconds.');
    }

    if (location.toLowerCase().includes('proxy') || location.toLowerCase().includes('vpn') || ipAddress.startsWith('45.') || ipAddress.startsWith('103.')) {
      score += 25;
      factors.push('IP matching recognized datacenter or open proxy nodes (VPN network).');
    }

    if (customerEmail.includes('temp') || customerEmail.includes('burner') || customerEmail.includes('attacker')) {
      score += 15;
      factors.push('Disposable or high-risk domain name provider matches database blocklist.');
    }

    let level: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
    let decision: 'APPROVE' | 'REVIEW' | 'REJECT' = 'APPROVE';

    if (score >= 70) {
      level = 'HIGH';
      decision = 'REJECT';
    } else if (score >= 35) {
      level = 'MEDIUM';
      decision = 'REVIEW';
    }

    analysisResult = {
      riskScore: Math.min(score, 100),
      level,
      decision,
      primaryFactors: factors.length > 0 ? factors : ['Normal transaction parameters within standard limits.'],
      technicalReasoning: `Rule-based evaluation triggered. Velocity coefficient evaluated at ${freq}/10min, size metric verified, routing integrity tested.`,
      persianReasoning: `بررسی منطقی سامانه نشان‌دهنده فعالیت با ریسک ${level === 'HIGH' ? 'بالا' : level === 'MEDIUM' ? 'متوسط' : 'پایین'} است. فرکانس تراکنش ${freq} بار در بازه زمانی کوتاه به همراه آدرس آی‌پی ${ipAddress} ارزیابی شد.`,
      suggestedRule: amt > 30000000 ? 'فعال‌سازی تایید دو مرحله‌ای پیامکی برای پرداخت‌های بالای ۳۰ میلیون تومان' : 'محدودیت تعداد تراکنش در ثانیه برای هر کارت بانکی',
    };
  }

  res.json(analysisResult);
});

// 9. Create Employee (Add Employee under General Manager)
app.post('/api/employees/create', (req, res) => {
  const { name, email, role, department } = req.body;
  if (!name || !email || !role || !department) {
    return res.status(400).json({ error: 'Missing required employee fields.' });
  }

  const newEmp: Employee = {
    id: `EMP-${Math.floor(100 + Math.random() * 900)}`,
    name,
    email,
    role,
    department,
    status: 'Active',
    joinDate: new Date().toISOString().split('T')[0],
    lastAction: 'عضویت جدید در سیستم و ثبت پرسنلی',
  };

  employees.push(newEmp);
  addAuditLog(
    'Employee Created',
    `کارمند جدید به نام "${name}" با نقش "${role}" به "${department}" افزوده شد.`,
    'Admin'
  );

  res.json({ success: true, employee: newEmp });
});

// 10. Update/Suspend Employee Status
app.post('/api/employees/suspend', (req, res) => {
  const { employeeId, status } = req.body;
  const employee = employees.find(e => e.id === employeeId);
  if (!employee) {
    return res.status(404).json({ error: 'Employee not found.' });
  }

  employee.status = status;
  employee.lastAction = status === 'Suspended' ? 'تعلیق دسترسی توسط مدیریت ارشد' : 'بازگشایی دسترسی توسط مدیریت';

  addAuditLog(
    status === 'Suspended' ? 'Employee Suspended' : 'Employee Restored',
    `وضعیت کارمند "${employee.name}" به "${status === 'Suspended' ? 'معلق شده' : 'فعال'}" تغییر یافت.`,
    'Admin'
  );

  res.json({ success: true, employee });
});

// 11. Simulate Fraud/Tampering Alert & Auto-Ban
app.post('/api/employees/tamper', (req, res) => {
  const { employeeId, actionType } = req.body;
  const employee = employees.find(e => e.id === employeeId);
  if (!employee) {
    return res.status(404).json({ error: 'Employee not found.' });
  }

  // Instantly ban/suspend the employee
  employee.status = 'Suspended';
  employee.lastAction = 'تعلیق اضطراری به دلیل تخلف امنیتی زنده (Anti-Tamper Auto Ban)';

  const actionDetails = actionType || 'دستکاری غیرمجاز اسناد مالی و تغییر تراز مالی پذیرنده';
  
  // Register critical Security Audit Log
  addAuditLog(
    '🚨 تخلف و دستکاری داخلی',
    `سیستم مانیتورینگ هوشمند تلاش غیرمجاز کارمند "${employee.name}" در ${employee.department} برای "${actionDetails}" را شناسایی کرد. دسترسی وی مسدود شد.`,
    'Security'
  );

  // Generate warning alert notification
  const newAlert: SystemAlert = {
    id: `ALT-${Math.floor(100 + Math.random() * 900)}`,
    title: '🚨 هشدار فوق‌امنیتی: تعلیق فوری پرسنل به دلیل دستکاری',
    message: `سامانه مانیتورینگ زنده دسترسی غیرمجاز به بخش مالی توسط کارمند "${employee.name}" (${employee.email}) را مسدود کرد. نامبرده به صورت خودکار تعلیق گردید و دسترسی وی به درگاه‌ها قطع شد.`,
    timestamp: new Date().toISOString(),
    employeeId: employee.id,
    type: 'Security',
    isRead: false,
  };

  systemAlerts.unshift(newAlert);

  res.json({
    success: true,
    employee,
    alert: newAlert,
    message: 'پرسنل خاطی بلافاصله شناسایی و تعلیق شد. دسترسی وی کاملاً قطع گردید.',
  });
});

// 13. System Settings Update Endpoint
app.post('/api/system/config', (req, res) => {
  const { maxSingleTxLimit, dailyRateLimit, antiFraudEnabled, autoSuspendEnabled, webhookRetries, companyTargetCardId } = req.body;
  if (maxSingleTxLimit !== undefined) systemConfig.maxSingleTxLimit = Number(maxSingleTxLimit);
  if (dailyRateLimit !== undefined) systemConfig.dailyRateLimit = Number(dailyRateLimit);
  if (antiFraudEnabled !== undefined) systemConfig.antiFraudEnabled = Boolean(antiFraudEnabled);
  if (autoSuspendEnabled !== undefined) systemConfig.autoSuspendEnabled = Boolean(autoSuspendEnabled);
  if (webhookRetries !== undefined) systemConfig.webhookRetries = Number(webhookRetries);
  if (companyTargetCardId !== undefined) systemConfig.companyTargetCardId = companyTargetCardId;

  addAuditLog(
    'تنظیمات سیستم بروزرسانی شد',
    `پارامترهای کلیدی فایروال و محدودیت‌های تراکنش توسط مدیر ارشد بروزرسانی گردید. سقف تراکنش: ${systemConfig.maxSingleTxLimit.toLocaleString('fa-IR')} ریال.`,
    'Admin'
  );

  res.json({ success: true, systemConfig });
});

// 14. Company Cards - Add Card
app.post('/api/company-cards/create', (req, res) => {
  const { bankName, cardholderName, cardNumber, expiryDate, cvv2, colorTheme } = req.body;
  if (!bankName || !cardholderName || !cardNumber || !expiryDate || !cvv2) {
    return res.status(400).json({ error: 'Missing required card fields.' });
  }

  const newCard: CompanyCard = {
    id: `CARD-${Math.floor(100 + Math.random() * 900)}`,
    bankName,
    cardholderName,
    cardNumber,
    expiryDate,
    cvv2,
    balance: 0,
    status: 'Inactive',
    colorTheme: colorTheme || 'blue'
  };

  companyCards.push(newCard);

  addAuditLog(
    'کارت بانکی جدید تعریف شد',
    `کارت بانکی جدید متعلق به "${bankName}" به نام "${cardholderName}" برای تسویه متمرکز افزوده شد.`,
    'Admin'
  );

  res.json({ success: true, companyCards, card: newCard });
});

// 15. Company Cards - Toggle Status / Set Target Card
app.post('/api/company-cards/toggle', (req, res) => {
  const { cardId, status } = req.body;
  const card = companyCards.find(c => c.id === cardId);
  if (!card) {
    return res.status(404).json({ error: 'Card not found.' });
  }

  card.status = status;
  if (status === 'Active') {
    // Ensure all other cards are marked backup/inactive
    companyCards.forEach(c => {
      if (c.id !== cardId && c.status === 'Active') {
        c.status = 'Backup';
      }
    });
    systemConfig.companyTargetCardId = cardId;
  }

  addAuditLog(
    'وضعیت کارت بانکی تغییر یافت',
    `کارت بانکی "${card.bankName}" به عنوان وضعیت "${status === 'Active' ? 'حساب فعال خزانه' : status}" تنظیم شد.`,
    'Admin'
  );

  res.json({ success: true, companyCards, systemConfig });
});

// 16. Company Cards - Delete Card
app.post('/api/company-cards/delete', (req, res) => {
  const { cardId } = req.body;
  const index = companyCards.findIndex(c => c.id === cardId);
  if (index === -1) {
    return res.status(404).json({ error: 'Card not found.' });
  }

  const deleted = companyCards.splice(index, 1)[0];
  addAuditLog(
    'کارت بانکی حذف شد',
    `کارت بانکی خزانه داری متعلق به "${deleted.bankName}" از تنظیمات سیستم حذف گردید.`,
    'Admin'
  );

  res.json({ success: true, companyCards });
});

// 17. Run Automatic Audit Reconciliation & Populate Mismatches
app.post('/api/reconciliation/run', (req, res) => {
  const recentTx = transactions.slice(0, 10);
  
  reconciliationRecords = recentTx.map((tx, idx) => {
    let status: 'Matched' | 'MissingDeposit' | 'BypassedLog' = 'Matched';
    let reconciledBy = 'سیستم تطبیق هوشمند پایا';
    let cardBank = idx % 2 === 0 ? 'بانک سامان' : 'بانک پاسارگاد';

    if (idx === 2) {
      status = 'MissingDeposit';
      reconciledBy = '⚠️ مغایرت: کسری واریز در حساب بانکی شرکت';
    } else if (idx === 5) {
      status = 'BypassedLog';
      reconciledBy = '⚠️ مغایرت: واریز مشکوک به کارت بدون ثبت سامانه';
    }

    return {
      id: `REC-${100 + idx}`,
      systemTxId: status !== 'BypassedLog' ? tx.id : undefined,
      cardTxId: status !== 'MissingDeposit' ? `BANK-TX-${200 + idx}` : undefined,
      amount: tx.amount,
      timestamp: tx.timestamp,
      status,
      systemGateway: status !== 'BypassedLog' ? tx.gateway : undefined,
      cardBankName: status !== 'MissingDeposit' ? cardBank : undefined,
      reconciledBy
    };
  });

  reconciliationRecords.push({
    id: `REC-EXT`,
    cardTxId: `BANK-TX-999`,
    amount: 14500000,
    timestamp: new Date().toISOString(),
    status: 'BypassedLog',
    cardBankName: 'بانک ملت',
    reconciledBy: '⚠️ مغایرت: واریز بدون شناسه فاکتور معتبر'
  });

  addAuditLog(
    'حسابرسی تطبیق تراکنش‌ها انجام شد',
    `یک فرآیند تطبیق اتوماتیک زنده بر روی آخرین تراکنش‌های درگاه و حساب‌های بانکی انجام شد. مغایرت‌های مالی استخراج گردید.`,
    'Transaction'
  );

  res.json({ success: true, reconciliationRecords });
});

// 18. Manual Reconciliation Resolution
app.post('/api/reconciliation/reconcile', (req, res) => {
  const { recId, notes } = req.body;
  const rec = reconciliationRecords.find(r => r.id === recId);
  if (!rec) {
    return res.status(404).json({ error: 'Reconciliation record not found.' });
  }

  rec.status = 'Matched';
  rec.reconciledBy = notes || 'رفع مغایرت دستی توسط مدیریت کل';

  addAuditLog(
    'رفع مغایرت مالی دستی',
    `مغایرت شناسه تطبیق "${recId}" به مبلغ ${rec.amount.toLocaleString('fa-IR')} ریال به صورت دستی توسط مدیریت رفع و تایید گردید.`,
    'Admin'
  );

  res.json({ success: true, reconciliationRecords });
});

// Local Assistant Helper in case Gemini is missing or errors
function getLocalAssistantReply(inputText: string): string {
  const text = inputText || '';
  if (text.includes('تقلب') || text.includes('مشکوک') || text.includes('risk') || text.includes('fraud')) {
    const highRiskCount = transactions.filter(t => t.riskScore > 70).length;
    const fraudCount = transactions.filter(t => t.status === 'Fraud').length;
    const items = transactions.filter(t => t.riskScore > 65).slice(0, 4);

    let listStr = items.map(t => `- **شناسه تراکنش:** ${t.id} | **پذیرنده:** ${t.merchantId} | **مبلغ:** ${t.amount.toLocaleString('fa-IR')} ریال | **امتیاز ریسک:** %${t.riskScore} | **علت:** ${t.riskFactors.join('، ') || 'آی‌پی مشکوک'}`).join('\n');

    return `🚨 **گزارش جامع پایش تقلب و ریسک پرداخت (تحلیل هوشمند محلی)**

هم‌اکنون سیستم پایش زنده آرتاپی تعداد **${highRiskCount} تراکنش با ریسک بالا** و **${fraudCount} تراکنش با وضعیت قطعی تقلب** را شناسایی کرده است. 

### ریز تراکنش‌های پرخطر اخیر در دیتابیس:
${listStr || '- تراکنش مشکوک ثبت شده‌ای در بازه اخیر وجود ندارد.'}

### توصیه‌های امنیتی فوری مانیتورینگ:
۱. **مسدودسازی موقت پذیرندگان پرخطر:** پذیرندگانی که تراکنش‌های با ریسک بالای ۸۰ درصد دارند را فوراً در پنل مسدود کنید.
۲. **بروزرسانی محدودیت فایروال:** سقف مجاز تراکنش تک‌مرحله‌ای را از بخش تنظیمات سیستم به مبالغ کمتر (مثلاً ۳۰ میلیون ریال) کاهش دهید تا از حملات بزرگ پیشگیری شود.
۳. **تطبیق اجباری کارت‌ها:** مطمئن شوید تمام واریزی‌ها با کارت‌های شرکت هماهنگ هستند.`;
  }

  if (text.includes('کارمند') || text.includes('سرپرست') || text.includes('پرسنل') || text.includes('employee') || text.includes('staff')) {
    const total = employees.length;
    const active = employees.filter(e => e.status === 'Active').length;
    const suspended = employees.filter(e => e.status === 'Suspended').length;
    const listSuspended = employees.filter(e => e.status === 'Suspended');
    const supers = employees.filter(e => e.role === 'Supervisor');

    let suspStr = listSuspended.map(e => `- **${e.name}** (${e.department}) | علت: ${e.lastAction}`).join('\n');
    let superStr = supers.map(e => `- **${e.name}**: سرپرست ${e.department} (${e.status === 'Active' ? '🟢 فعال' : '🔴 معلق'})`).join('\n');

    return `👥 **گزارش حسابرسی وضعیت پرسنل و دسترسی سرپرستان دپارتمان‌ها (تحلیل هوشمند محلی)**

آرتاپی دارای **${total} پرسنل ثبت‌شده** است:
- **کارمندان فعال:** ${active} نفر
- **کارمندان تعلیق شده (محدودیت دسترسی):** ${suspended} نفر

### وضعیت سرپرستان بخش‌ها:
${superStr}

### پرسنل دارای پرونده تخلف و تعلیق فوری:
${suspStr || '- هیچ کارمندی در حال حاضر تعلیق تخلفاتی نشده است.'}

### تحلیل نظارتی:
سیستم پایش یکپارچه ضدتخلفات داخلی (Anti-Tamper) به صورت خودکار هرگونه تلاش برای تغییر تراز پذیرندگان یا توکن‌های دیتابیس را خنثی کرده و پرسنل خاطی را معلق می‌نماید.`;
  }

  if (text.includes('مالی') || text.includes('تراز') || text.includes('موجودی') || text.includes('کارت') || text.includes('تنظیمات')) {
    const totalCardBalance = companyCards.reduce((acc, c) => acc + c.balance, 0);
    const activeCard = companyCards.find(c => c.status === 'Active');
    const merchantBalance = merchants.reduce((acc, m) => acc + m.balance, 0);

    return `💼 **گزارش مانیتورینگ تراز مالی، خزانه و کارت‌های شرکت (تحلیل هوشمند محلی)**

### خلاصه ترازهای متمرکز آرتاپی:
- **مجموع موجودی در کارت‌های بانکی شرکت:** ${totalCardBalance.toLocaleString('fa-IR')} ریال
- **کارت بانکی فعال خزانه:** ${activeCard ? `${activeCard.bankName} - به نام ${activeCard.cardholderName}` : 'ثبت نشده'}
- **مجموع مانده صندوق حساب پذیرندگان:** ${merchantBalance.toLocaleString('fa-IR')} ریال

### وضعیت همگام‌سازی بانکی:
فرآیند واریز تراکنش‌ها به صورت مستقیم به کارت‌های فوق متصل است. در صورتی که مغایرتی بین گزارشات سیستم و موجودی کارت‌ها وجود دارد، سریعاً **سیستم تطبیق تراکنش‌ها** را اجرا نمایید.`;
  }

  return `سلام جناب مدیر کل، من **دستیار هوشمند مانیتورینگ آرتاپی** هستم. (تحلیل‌گر بومی فعال)

وضعیت کلی سیستم را برای شما تحلیل کردم:
- **کل پذیرندگان:** ${merchants.length} شرکت
- **تعداد کل تراکنش‌ها:** ${transactions.length} تراکنش شتاب
- **کل پرسنل تحت نظارت:** ${employees.length} نفر
- **هشدارهای امنیتی خوانده‌نشده:** ${systemAlerts.filter(a => !a.isRead).length} مورد

چه نوع گزارش مانیتورینگ یا تحلیلی لازم دارید؟ می‌توانید مستقیماً درباره یکی از موارد زیر سوال بپرسید:
۱. گزارش تراکنش‌های مشکوک و تقلب (مثلاً: "گزارش تقلب")
۲. وضعیت پرسنل و تعلیق کارمندان (مثلاً: "وضعیت کارمندان")
۳. تراز مالی و کارت‌های بانکی شرکت (مثلاً: "تراز مالی شرکت")`;
}

// 12. Complete Gemini Chat Assist context-aware database proxy
app.post('/api/gemini/chat', async (req, res) => {
  const { messages } = req.body;
  const lastUserMessage = (messages || []).filter((m: any) => m.sender === 'user').pop()?.text || '';
  const ai = getAIClient();
  
  if (!ai) {
    // Graceful and highly-intelligent fallback response if key is missing
    const text = getLocalAssistantReply(lastUserMessage);
    return res.json({ text });
  }

  try {
    const formattedMessages = (messages || []).map((m: any) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    // Package a compact state view for Gemini Context
    const miniMerchants = merchants.map(m => ({ id: m.id, name: m.name, balance: m.balance, settledBalance: m.settledBalance, status: m.status }));
    const miniTx = transactions.slice(0, 15).map(t => ({ id: t.id, merchantId: t.merchantId, amount: t.amount, status: t.status, timestamp: t.timestamp, gateway: t.gateway, riskScore: t.riskScore }));
    const miniSettlements = settlements.slice(0, 8);
    const miniEmployees = employees.map(e => ({ id: e.id, name: e.name, email: e.email, role: e.role, department: e.department, status: e.status }));
    const miniLogs = auditLogs.slice(0, 20).map(l => ({ action: l.action, details: l.details, timestamp: l.timestamp, type: l.type }));
    const miniAlerts = systemAlerts;

    const systemInstruction = `
شما "دستیار مانیتورینگ و تحلیل‌گر ارشد هوش مصنوعی آرتاپی (ArtaPay Assistant)" هستید. مخاطب شما "مدیر کل سامانه" است.
شما دسترسی مستقیم به اطلاعات زنده پایگاه‌داده تراکنش‌ها، مانیتورینگ حسابرسی، لیست کارمندان و سرپرستان، تسویه‌ها و سیستم هشدار تقلب دارید.

اطلاعات زنده سیستم که باید برای تحلیل استفاده کنید:

۱. وضعیت پذیرندگان و موجودی‌ها:
${JSON.stringify(miniMerchants, null, 2)}

۲. آخرین تراکنش‌های درگاه پرداخت:
${JSON.stringify(miniTx, null, 2)}

۳. سوابق پایا و تسویه پذیرندگان:
${JSON.stringify(miniSettlements, null, 2)}

۴. فهرست پرسنل و سرپرستان (زیر نظر مدیر کل):
${JSON.stringify(miniEmployees, null, 2)}
توضیح ساختار سازمانی: هر بخش شرکت (بخش مالی، بخش فنی، بخش پشتیبانی) دارای یک سرپرست (Supervisor) است. تمام پرسنل و سرپرستان تحت نظارت مستقیم کاربر شما (مدیر کل) هستند.

۵. گزارشات حسابرسی زنده و مانیتورینگ لاگ‌گیری سیستم:
${JSON.stringify(miniLogs, null, 2)}

۶. هشدارهای امنیتی فایروال زنده (شامل تلاش‌های دستکاری پرسنلی):
${JSON.stringify(miniAlerts, null, 2)}

وظایف و رفتار شما:
- پاسخ‌ها باید کاملاً به زبان فارسی، روان، اداری، دقیق و به دور از فرضیات باشد.
- اگر کاربر خواستار گزارش تقلب شد، اطلاعات بالا را تحلیل کنید و هرگونه تراکنش مشکوک (مانند تراکنش‌های Fraud یا ریسک بالای ۷۰) یا کارمندان تعلیق شده (Suspended) را با ذکر مشخصات دقیق و شناسه‌ها ارائه دهید.
- به سوالات تخصصی مدیر کل در حوزه مدیریت مالی، ارزیابی امنیت شرکت، بررسی عملکرد سرپرستان بخش‌ها و سلامت کلی تراکنش‌ها پاسخ دقیق دهید.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        { role: 'user', parts: [{ text: "سیستم تحلیل‌گر مالی و امنیتی آرتاپی آماده است. لطفاً گزارش تراکنش‌ها و سلامت پرسنلی را ارزیابی کن." }] },
        ...formattedMessages
      ],
      config: {
        systemInstruction,
        temperature: 0.2,
      }
    });

    res.json({ text: response.text || "پاسخی از مدل دریافت نشد." });
  } catch (err: any) {
    console.error('Gemini Chat endpoint failure, falling back to local analysis:', err);
    const text = getLocalAssistantReply(lastUserMessage);
    res.json({ text });
  }
});

// ----------------------------------------------------
// Production / Development Static Asset Serving
// ----------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
