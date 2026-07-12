export interface User {
  phone: string;
  name: string;
  role: 'user' | 'admin';
  balance: number;
  referralCode: string; // The user's own code
  referredBy?: string;  // The code of the person who referred them
  createdAt: string;
  password?: string;
}

export interface InvestmentPlan {
  id: string;
  name: string;
  aporte: number;
  dailyReturn: number;
  monthlyReturn: number;
  oneHundredDaysReturn: number;
  annualReturn: number;
}

export interface ActivePlan {
  id: string;
  phone: string; // Owner phone
  planId: string;
  name: string;
  aporte: number;
  dailyReturn: number;
  accumulated: number;
  daysActive: number;
  status: 'active' | 'completed' | 'pending';
  createdAt: string;
}

export interface Deposit {
  id: string;
  phone: string;
  userName: string;
  amount: number;
  method: 'bank' | 'crypto';
  bankName?: string; // e.g. "BAI", "BFA", "Standard Bank", "BIC"
  txId: string;
  receiptName: string;
  receiptUrl: string; // Proof of payment document blob/data url
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Withdrawal {
  id: string;
  phone: string;
  userName: string;
  amount: number;
  bankName: string;
  accountHolder: string;
  iban: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface GiftCode {
  id: string;
  code: string;
  amount: number;
  maxUses: number;
  uses: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  phone: string;
  type: 'deposit' | 'withdrawal' | 'plan_purchase' | 'daily_yield' | 'referral_bonus' | 'gift_code';
  amount: number;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  details: string;
  createdAt: string;
}

export interface NetworkCommission {
  id: string;
  phone: string; // Earner phone
  fromPhone: string; // Referrer from
  fromName: string;
  level: number; // 1, 2, or 3
  amount: number;
  createdAt: string;
}

export interface FAQ {
  id: string;
  category: 'deposits' | 'withdrawals' | 'affiliates' | 'general';
  question: string;
  answer: string;
}

export interface FixedTermInvestment {
  id: string;
  phone: string;
  amount: number;
  durationDays: number;
  returnPercent: number;
  totalReturn: number;
  daysRemaining: number;
  status: 'active' | 'completed';
  createdAt: string;
}
