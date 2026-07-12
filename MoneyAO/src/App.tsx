import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, ActivePlan, Deposit, Withdrawal, GiftCode, Transaction, NetworkCommission, FixedTermInvestment 
} from './types';
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Plans from './components/Plans';
import Deposits from './components/Deposits';
import Withdrawals from './components/Withdrawals';
import Affiliates from './components/Affiliates';
import Profile from './components/Profile';
import AdminPanel from './components/AdminPanel';

// Seed some initial demo data if localStorage is empty
const seedInitialData = () => {
  const initialUsers: User[] = [
    {
      phone: '942691403',
      name: 'Luis Calembela',
      role: 'admin',
      balance: 155000,
      referralCode: 'AO001',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      password: '15881588'
    },
    {
      phone: '911223344',
      name: 'Manuel Francisco',
      role: 'user',
      balance: 82000,
      referralCode: 'AO002',
      referredBy: 'AO001',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      password: 'user123'
    },
    {
      phone: '933445566',
      name: 'Isabel dos Santos',
      role: 'user',
      balance: 500,
      referralCode: 'AO003',
      referredBy: 'AO002',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      password: 'user456'
    }
  ];

  const initialActivePlans: ActivePlan[] = [
    {
      id: 'AP-1',
      phone: '911223344',
      planId: 'AO2',
      name: 'AO2',
      aporte: 20000,
      dailyReturn: 2000,
      accumulated: 6000,
      daysActive: 3,
      status: 'active',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const initialDeposits: Deposit[] = [
    {
      id: 'DEP-1',
      phone: '933445566',
      userName: 'Isabel dos Santos',
      amount: 20000,
      method: 'bank',
      bankName: 'BAI',
      txId: 'REF10293847291',
      receiptName: 'comprovativo_isabel_bai.png',
      receiptUrl: 'placeholder_comprovante_url',
      status: 'pending',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'DEP-2',
      phone: '911223344',
      userName: 'Manuel Francisco',
      amount: 50000,
      method: 'bank',
      bankName: 'BFA',
      txId: 'FT102938472910',
      receiptName: 'comprovativo_manuel_bfa.png',
      receiptUrl: 'placeholder_comprovante_url',
      status: 'approved',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const initialWithdrawals: Withdrawal[] = [
    {
      id: 'WITH-1',
      phone: '911223344',
      userName: 'Manuel Francisco',
      amount: 5000,
      bankName: 'Standard Bank',
      accountHolder: 'Manuel Francisco',
      iban: 'AO06006001460100381484013',
      status: 'pending',
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
    }
  ];

  const initialGiftCodes: GiftCode[] = [
    {
      id: 'GC-1',
      code: 'FIDELIDADE-KWANZA',
      amount: 10000,
      maxUses: 10,
      uses: 2,
      createdAt: new Date().toISOString()
    },
    {
      id: 'GC-2',
      code: 'BONUS-AO-NIGHT',
      amount: 2500,
      maxUses: 50,
      uses: 12,
      createdAt: new Date().toISOString()
    }
  ];

  const initialTransactions: Transaction[] = [
    {
      id: 'TX-1',
      phone: '911223344',
      type: 'deposit',
      amount: 50000,
      status: 'completed',
      details: 'Depósito Aprovado (BFA)',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TX-2',
      phone: '911223344',
      type: 'plan_purchase',
      amount: 20000,
      status: 'completed',
      details: 'Ativação Plano AO2',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TX-3',
      phone: '911223344',
      type: 'daily_yield',
      amount: 2000,
      status: 'completed',
      details: 'Rendimento Diário AO2 (Dia 1)',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TX-4',
      phone: '911223344',
      type: 'daily_yield',
      amount: 2000,
      status: 'completed',
      details: 'Rendimento Diário AO2 (Dia 2)',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TX-5',
      phone: '911223344',
      type: 'daily_yield',
      amount: 2000,
      status: 'completed',
      details: 'Rendimento Diário AO2 (Dia 3)',
      createdAt: new Date().toISOString()
    }
  ];

  const initialCommissions: NetworkCommission[] = [
    {
      id: 'COMM-1',
      phone: '942691403', // luis calembela gets 10% of Manuel Francisco's deposit
      fromPhone: '911223344',
      fromName: 'Manuel Francisco',
      level: 1,
      amount: 5000,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  localStorage.setItem('moneyao_users', JSON.stringify(initialUsers));
  localStorage.setItem('moneyao_activePlans', JSON.stringify(initialActivePlans));
  localStorage.setItem('moneyao_deposits', JSON.stringify(initialDeposits));
  localStorage.setItem('moneyao_withdrawals', JSON.stringify(initialWithdrawals));
  localStorage.setItem('moneyao_giftcodes', JSON.stringify(initialGiftCodes));
  localStorage.setItem('moneyao_transactions', JSON.stringify(initialTransactions));
  localStorage.setItem('moneyao_commissions', JSON.stringify(initialCommissions));
};

export default function App() {
  // Check if we need to seed the data
  if (!localStorage.getItem('moneyao_users')) {
    seedInitialData();
  }

  // Load state from localStorage
  const [users, setUsers] = useState<User[]>(() => JSON.parse(localStorage.getItem('moneyao_users') || '[]'));
  const [activePlans, setActivePlans] = useState<ActivePlan[]>(() => JSON.parse(localStorage.getItem('moneyao_activePlans') || '[]'));
  const [fixedTermInvestments, setFixedTermInvestments] = useState<FixedTermInvestment[]>(() => JSON.parse(localStorage.getItem('moneyao_fixedTermInvestments') || '[]'));
  const [deposits, setDeposits] = useState<Deposit[]>(() => JSON.parse(localStorage.getItem('moneyao_deposits') || '[]'));
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(() => JSON.parse(localStorage.getItem('moneyao_withdrawals') || '[]'));
  const [giftCodes, setGiftCodes] = useState<GiftCode[]>(() => JSON.parse(localStorage.getItem('moneyao_giftcodes') || '[]'));
  const [transactions, setTransactions] = useState<Transaction[]>(() => JSON.parse(localStorage.getItem('moneyao_transactions') || '[]'));
  const [commissions, setCommissions] = useState<NetworkCommission[]>(() => JSON.parse(localStorage.getItem('moneyao_commissions') || '[]'));

  // Authentication & Navigation
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('moneyao_logged_in_user');
    return cached ? JSON.parse(cached) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAdminMode, setIsAdminMode] = useState(false);

  // Run a one-time migration to change admin phone 923456789 to 942691403 and ensure security rules
  useEffect(() => {
    // 1. Update users
    setUsers(prev => {
      let changed = false;
      const updated = prev.map(u => {
        let uPhone = u.phone;
        let uPassword = u.password;
        let uRole = u.role;
        let uRefCode = u.referralCode;
        let uRefBy = u.referredBy;
        let needsUpdate = false;

        // Migrate old phone
        if (uPhone === '923456789') {
          uPhone = '942691403';
          needsUpdate = true;
        }

        // Migrate old referral codes
        if (uRefCode === 'LUIS-1029') { uRefCode = 'AO001'; needsUpdate = true; }
        if (uRefCode === 'MANU-5524') { uRefCode = 'AO002'; needsUpdate = true; }
        if (uRefCode === 'ISAB-9182') { uRefCode = 'AO003'; needsUpdate = true; }

        if (uRefBy === 'LUIS-1029') { uRefBy = 'AO001'; needsUpdate = true; }
        if (uRefBy === 'MANU-5524') { uRefBy = 'AO002'; needsUpdate = true; }
        if (uRefBy === 'ISAB-9182') { uRefBy = 'AO003'; needsUpdate = true; }

        // Role & Password security
        if (uPhone === '942691403') {
          if (uPassword !== '15881588') {
            uPassword = '15881588';
            needsUpdate = true;
          }
          if (uRole !== 'admin') {
            uRole = 'admin';
            needsUpdate = true;
          }
        } else {
          if (!uPassword) {
            uPassword = '123456';
            needsUpdate = true;
          }
          if (uRole === 'admin') {
            uRole = 'user';
            needsUpdate = true;
          }
        }

        if (needsUpdate) {
          changed = true;
          return { ...u, phone: uPhone, password: uPassword, role: uRole, referralCode: uRefCode, referredBy: uRefBy };
        }
        return u;
      });

      // Ensure admin user actually exists in the array
      const hasAdmin = updated.some(u => u.phone === '942691403');
      if (!hasAdmin) {
        updated.push({
          phone: '942691403',
          name: 'Luis Calembela',
          role: 'admin',
          balance: 155000,
          referralCode: 'AO001',
          createdAt: new Date().toISOString(),
          password: '15881588'
        });
        changed = true;
      }

      if (changed) {
        return updated;
      }
      return prev;
    });

    // 2. Update currentUser
    if (currentUser) {
      let uPhone = currentUser.phone;
      let uPassword = currentUser.password;
      let uRole = currentUser.role;
      let uRefCode = currentUser.referralCode;
      let uRefBy = currentUser.referredBy;
      let needsUpdate = false;

      if (uPhone === '923456789') {
        uPhone = '942691403';
        needsUpdate = true;
      }

      if (uRefCode === 'LUIS-1029') { uRefCode = 'AO001'; needsUpdate = true; }
      if (uRefCode === 'MANU-5524') { uRefCode = 'AO002'; needsUpdate = true; }
      if (uRefCode === 'ISAB-9182') { uRefCode = 'AO003'; needsUpdate = true; }

      if (uRefBy === 'LUIS-1029') { uRefBy = 'AO001'; needsUpdate = true; }
      if (uRefBy === 'MANU-5524') { uRefBy = 'AO002'; needsUpdate = true; }
      if (uRefBy === 'ISAB-9182') { uRefBy = 'AO003'; needsUpdate = true; }

      if (uPhone === '942691403') {
        if (uPassword !== '15881588') {
          uPassword = '15881588';
          needsUpdate = true;
        }
        if (uRole !== 'admin') {
          uRole = 'admin';
          needsUpdate = true;
        }
      } else {
        if (!uPassword) {
          uPassword = '123456';
          needsUpdate = true;
        }
        if (uRole === 'admin') {
          uRole = 'user';
          needsUpdate = true;
        }
      }

      if (needsUpdate) {
        const updatedUser: User = { 
          ...currentUser, 
          phone: uPhone, 
          password: uPassword, 
          role: uRole as 'user' | 'admin', 
          referralCode: uRefCode, 
          referredBy: uRefBy 
        };
        setCurrentUser(updatedUser);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify(updatedUser));
      }
    }

    // 3. Update activePlans
    const hasOldPlans = activePlans.some(p => p.phone === '923456789');
    if (hasOldPlans) {
      setActivePlans(prev => prev.map(p => p.phone === '923456789' ? { ...p, phone: '942691403' } : p));
    }

    // 4. Update deposits
    const hasOldDeposits = deposits.some(d => d.phone === '923456789');
    if (hasOldDeposits) {
      setDeposits(prev => prev.map(d => d.phone === '923456789' ? { ...d, phone: '942691403' } : d));
    }

    // 5. Update withdrawals
    const hasOldWithdrawals = withdrawals.some(w => w.phone === '923456789');
    if (hasOldWithdrawals) {
      setWithdrawals(prev => prev.map(w => w.phone === '923456789' ? { ...w, phone: '942691403' } : w));
    }

    // 6. Update transactions
    const hasOldTx = transactions.some(t => t.phone === '923456789');
    if (hasOldTx) {
      setTransactions(prev => prev.map(t => t.phone === '923456789' ? { ...t, phone: '942691403' } : t));
    }

    // 7. Update commissions
    const hasOldComm = commissions.some(c => c.phone === '923456789' || c.fromPhone === '923456789');
    if (hasOldComm) {
      setCommissions(prev => prev.map(c => {
        const updated = { ...c };
        if (c.phone === '923456789') updated.phone = '942691403';
        if (c.fromPhone === '923456789') updated.fromPhone = '942691403';
        return updated;
      }));
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('moneyao_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('moneyao_activePlans', JSON.stringify(activePlans));
  }, [activePlans]);

  useEffect(() => {
    localStorage.setItem('moneyao_fixedTermInvestments', JSON.stringify(fixedTermInvestments));
  }, [fixedTermInvestments]);

  useEffect(() => {
    localStorage.setItem('moneyao_deposits', JSON.stringify(deposits));
  }, [deposits]);

  useEffect(() => {
    localStorage.setItem('moneyao_withdrawals', JSON.stringify(withdrawals));
  }, [withdrawals]);

  useEffect(() => {
    localStorage.setItem('moneyao_giftcodes', JSON.stringify(giftCodes));
  }, [giftCodes]);

  useEffect(() => {
    localStorage.setItem('moneyao_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('moneyao_commissions', JSON.stringify(commissions));
  }, [commissions]);

  // Sincronizar dados em tempo real entre separadores/janelas do navegador via storage event
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (!e.key || !e.key.startsWith('moneyao_')) return;
      
      try {
        if (e.key === 'moneyao_users' && e.newValue) {
          setUsers(JSON.parse(e.newValue));
        } else if (e.key === 'moneyao_activePlans' && e.newValue) {
          setActivePlans(JSON.parse(e.newValue));
        } else if (e.key === 'moneyao_fixedTermInvestments' && e.newValue) {
          setFixedTermInvestments(JSON.parse(e.newValue));
        } else if (e.key === 'moneyao_deposits' && e.newValue) {
          setDeposits(JSON.parse(e.newValue));
        } else if (e.key === 'moneyao_withdrawals' && e.newValue) {
          setWithdrawals(JSON.parse(e.newValue));
        } else if (e.key === 'moneyao_giftcodes' && e.newValue) {
          setGiftCodes(JSON.parse(e.newValue));
        } else if (e.key === 'moneyao_transactions' && e.newValue) {
          setTransactions(JSON.parse(e.newValue));
        } else if (e.key === 'moneyao_commissions' && e.newValue) {
          setCommissions(JSON.parse(e.newValue));
        } else if (e.key === 'moneyao_logged_in_user') {
          if (e.newValue) {
            const parsed = JSON.parse(e.newValue);
            setCurrentUser(parsed);
            setIsAdminMode(parsed.role === 'admin');
          } else {
            setCurrentUser(null);
            setIsAdminMode(false);
          }
        }
      } catch (err) {
        console.error("Erro ao processar sincronização por evento storage:", err);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Central Database Sync Engine with full-stack server
  const syncDatabase = async () => {
    try {
      const keys = [
        'users',
        'activePlans',
        'fixedTermInvestments',
        'deposits',
        'withdrawals',
        'giftcodes',
        'transactions',
        'commissions'
      ];
      const localData: Record<string, any> = {};
      for (const k of keys) {
        localData[k] = JSON.parse(localStorage.getItem('moneyao_' + k) || '[]');
      }

      const response = await fetch('/api/db/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(localData)
      });
      if (response.ok) {
        const serverData = await response.json();
        
        // Update local storage and React state ONLY if different
        const localUsersStr = localStorage.getItem('moneyao_users') || '[]';
        if (JSON.stringify(serverData.users) !== localUsersStr) {
          localStorage.setItem('moneyao_users', JSON.stringify(serverData.users));
          setUsers(serverData.users);
        }
        
        const localPlansStr = localStorage.getItem('moneyao_activePlans') || '[]';
        if (JSON.stringify(serverData.activePlans) !== localPlansStr) {
          localStorage.setItem('moneyao_activePlans', JSON.stringify(serverData.activePlans));
          setActivePlans(serverData.activePlans);
        }

        const localFixedStr = localStorage.getItem('moneyao_fixedTermInvestments') || '[]';
        if (JSON.stringify(serverData.fixedTermInvestments) !== localFixedStr) {
          localStorage.setItem('moneyao_fixedTermInvestments', JSON.stringify(serverData.fixedTermInvestments));
          setFixedTermInvestments(serverData.fixedTermInvestments);
        }

        const localDepsStr = localStorage.getItem('moneyao_deposits') || '[]';
        if (JSON.stringify(serverData.deposits) !== localDepsStr) {
          localStorage.setItem('moneyao_deposits', JSON.stringify(serverData.deposits));
          setDeposits(serverData.deposits);
        }

        const localWithsStr = localStorage.getItem('moneyao_withdrawals') || '[]';
        if (JSON.stringify(serverData.withdrawals) !== localWithsStr) {
          localStorage.setItem('moneyao_withdrawals', JSON.stringify(serverData.withdrawals));
          setWithdrawals(serverData.withdrawals);
        }

        const localGiftsStr = localStorage.getItem('moneyao_giftcodes') || '[]';
        if (JSON.stringify(serverData.giftcodes) !== localGiftsStr) {
          localStorage.setItem('moneyao_giftcodes', JSON.stringify(serverData.giftcodes));
          setGiftCodes(serverData.giftcodes);
        }

        const localTxsStr = localStorage.getItem('moneyao_transactions') || '[]';
        if (JSON.stringify(serverData.transactions) !== localTxsStr) {
          localStorage.setItem('moneyao_transactions', JSON.stringify(serverData.transactions));
          setTransactions(serverData.transactions);
        }

        const localCommsStr = localStorage.getItem('moneyao_commissions') || '[]';
        if (JSON.stringify(serverData.commissions) !== localCommsStr) {
          localStorage.setItem('moneyao_commissions', JSON.stringify(serverData.commissions));
          setCommissions(serverData.commissions);
        }

        // Handle logged-in user balance updates
        const cachedMeStr = localStorage.getItem('moneyao_logged_in_user');
        if (cachedMeStr) {
          const cachedMe = JSON.parse(cachedMeStr);
          const updatedMe = serverData.users.find((u: any) => u.phone === cachedMe.phone);
          if (updatedMe && JSON.stringify(updatedMe) !== cachedMeStr) {
            localStorage.setItem('moneyao_logged_in_user', JSON.stringify(updatedMe));
            setCurrentUser(updatedMe);
          }
        }
      }
    } catch (err) {
      console.error('Error syncing database:', err);
    }
  };

  // Run initial sync on mount and set up 3-second central server polling interval
  useEffect(() => {
    syncDatabase();
    
    const interval = setInterval(() => {
      syncDatabase();
    }, 3000);
    
    // Also sync on window focus
    window.addEventListener('focus', syncDatabase);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', syncDatabase);
    };
  }, []);

  // Handle Login
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('moneyao_logged_in_user', JSON.stringify(user));
    setIsAdminMode(user.role === 'admin');
    setActiveTab('dashboard');
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('moneyao_logged_in_user');
    setIsAdminMode(false);
  };

  // Handle Register
  const handleRegister = (name: string, phone: string, password: string, refCode?: string): User | null => {
    // Check if phone already registered
    if (users.some(u => u.phone === phone)) {
      return null;
    }

    // Validate upline if referral code supplied
    let verifiedReferredBy: string | undefined = undefined;
    if (refCode) {
      const cleanRef = refCode.trim().toUpperCase();
      const sponsor = users.find(u => u.referralCode.trim().toUpperCase() === cleanRef);
      if (sponsor) {
        verifiedReferredBy = sponsor.referralCode;
      }
    }

    // Generate sequential referral code like AO001, AO002...
    let maxNum = 0;
    users.forEach(u => {
      const match = u.referralCode.match(/^AO(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) {
          maxNum = num;
        }
      }
    });
    const nextNum = maxNum > 0 ? maxNum + 1 : users.length + 1;
    const sequentialRefCode = `AO${String(nextNum).padStart(3, '0')}`;

    const newUser: User = {
      phone,
      name,
      role: 'user',
      balance: 0,
      referralCode: sequentialRefCode,
      referredBy: verifiedReferredBy,
      createdAt: new Date().toISOString(),
      password
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    
    return newUser;
  };

  // Handle Deposit Submit
  const handleDepositSubmit = (
    amount: number, 
    method: 'bank' | 'crypto', 
    bankName: string, 
    txId: string, 
    receiptName: string, 
    receiptUrl: string
  ) => {
    if (!currentUser) return;

    const newDep: Deposit = {
      id: `DEP-${Date.now()}`,
      phone: currentUser.phone,
      userName: currentUser.name,
      amount,
      method,
      bankName: method === 'crypto' ? undefined : bankName,
      txId,
      receiptName,
      receiptUrl,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setDeposits(prev => [newDep, ...prev]);

    // Log a pending transaction
    const tx: Transaction = {
      id: `TX-DEP-${Date.now()}`,
      phone: currentUser.phone,
      type: 'deposit',
      amount,
      status: 'pending',
      details: `Depósito pendente via ${method === 'crypto' ? 'Cripto' : bankName}`,
      createdAt: new Date().toISOString()
    };

    setTransactions(prev => [tx, ...prev]);
  };

  // Handle Withdrawal Submit
  const handleWithdrawalSubmit = (
    amount: number, 
    bankName: string, 
    accountHolder: string, 
    iban: string
  ) => {
    if (!currentUser) return;

    // Deduct balance from current user
    const updatedUsers = users.map(u => {
      if (u.phone === currentUser.phone) {
        const newBal = u.balance - amount;
        // Update current user state as well
        setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        return { ...u, balance: newBal };
      }
      return u;
    });

    setUsers(updatedUsers);

    const newWith: Withdrawal = {
      id: `WITH-${Date.now()}`,
      phone: currentUser.phone,
      userName: currentUser.name,
      amount,
      bankName,
      accountHolder,
      iban,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setWithdrawals(prev => [newWith, ...prev]);

    // Log a pending transaction
    const tx: Transaction = {
      id: `TX-WITH-${Date.now()}`,
      phone: currentUser.phone,
      type: 'withdrawal',
      amount,
      status: 'pending',
      details: `Saque solicitado para ${bankName}`,
      createdAt: new Date().toISOString()
    };

    setTransactions(prev => [tx, ...prev]);
  };

  // Handle Purchase Plan
  const handlePurchasePlan = (plan: typeof import('./data/plans').Zp[0]) => {
    if (!currentUser) return;

    // Deduct balance
    const updatedUsers = users.map(u => {
      if (u.phone === currentUser.phone) {
        const newBal = u.balance - plan.aporte;
        setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        return { ...u, balance: newBal };
      }
      return u;
    });
    setUsers(updatedUsers);

    // Create active plan
    const newActive: ActivePlan = {
      id: `AP-${Date.now()}`,
      phone: currentUser.phone,
      planId: plan.id,
      name: plan.name,
      aporte: plan.aporte,
      dailyReturn: plan.dailyReturn,
      accumulated: 0,
      daysActive: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    setActivePlans(prev => [newActive, ...prev]);

    // Log complete transaction
    const tx: Transaction = {
      id: `TX-PURCH-${Date.now()}`,
      phone: currentUser.phone,
      type: 'plan_purchase',
      amount: plan.aporte,
      status: 'completed',
      details: `Compra de Plano ${plan.name}`,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [tx, ...prev]);
  };

  // Handle Purchase Fixed Term Fund
  const handlePurchaseFixedTerm = (amount: number, durationDays: number, returnPercent: number) => {
    if (!currentUser) return;

    // Deduct balance
    const updatedUsers = users.map(u => {
      if (u.phone === currentUser.phone) {
        const newBal = u.balance - amount;
        setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        return { ...u, balance: newBal };
      }
      return u;
    });
    setUsers(updatedUsers);

    // Calculate total return
    const profit = amount * (returnPercent / 100);
    const totalReturn = amount + profit;

    const newInvestment: FixedTermInvestment = {
      id: `FT-${Date.now()}`,
      phone: currentUser.phone,
      amount,
      durationDays,
      returnPercent,
      totalReturn,
      daysRemaining: durationDays,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    setFixedTermInvestments(prev => [newInvestment, ...prev]);

    // Log transaction
    const tx: Transaction = {
      id: `TX-FT-PURCH-${Date.now()}`,
      phone: currentUser.phone,
      type: 'plan_purchase',
      amount,
      status: 'completed',
      details: `Fundo a Prazo ${durationDays} Dias (${returnPercent}% de Bónus)`,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [tx, ...prev]);
  };

  // Handle Redeem Gift Code
  const handleRedeemGiftCode = (code: string) => {
    if (!currentUser) return { success: false, error: 'Inicie sessão para resgatar.' };

    const found = giftCodes.find(gc => gc.code === code);
    if (!found) {
      return { success: false, error: 'Código de presente inválido.' };
    }

    if (found.uses >= found.maxUses) {
      return { success: false, error: 'Código de bónus atingiu o limite de utilizações.' };
    }

    // Check if user already redeemed this code
    const alreadyRedeemed = transactions.some(
      t => t.phone === currentUser.phone && t.type === 'gift_code' && t.details.includes(code)
    );
    if (alreadyRedeemed) {
      return { success: false, error: 'Já resgatou este código de bónus anteriormente.' };
    }

    // Update gift code uses
    setGiftCodes(prev => prev.map(gc => {
      if (gc.id === found.id) {
        return { ...gc, uses: gc.uses + 1 };
      }
      return gc;
    }));

    // Add balance to current user
    const updatedUsers = users.map(u => {
      if (u.phone === currentUser.phone) {
        const newBal = u.balance + found.amount;
        setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        return { ...u, balance: newBal };
      }
      return u;
    });
    setUsers(updatedUsers);

    // Log transaction
    const tx: Transaction = {
      id: `TX-GIFT-${Date.now()}`,
      phone: currentUser.phone,
      type: 'gift_code',
      amount: found.amount,
      status: 'completed',
      details: `Código de Presente: ${code}`,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [tx, ...prev]);

    return { success: true, amount: found.amount };
  };

  // --- ADMIN ACTIONS ---

  // Approve Deposit
  const handleApproveDeposit = (depositId: string) => {
    handleBatchApproveDeposits([depositId]);
  };

  const handleBatchApproveDeposits = (depositIds: string[]) => {
    const depsToApprove = deposits.filter(d => depositIds.includes(d.id) && d.status === 'pending');
    if (depsToApprove.length === 0) return;

    setDeposits(prev => prev.map(d => depositIds.includes(d.id) ? { ...d, status: 'approved' } : d));

    setTransactions(prev => prev.map(t => {
      const correspondingDeposit = depsToApprove.find(d => 
        t.phone === d.phone && t.type === 'deposit' && t.status === 'pending' && t.amount === d.amount
      );
      if (correspondingDeposit) {
        return { ...t, status: 'completed', details: `Depósito Aprovado (${correspondingDeposit.bankName || 'Cripto'})` };
      }
      return t;
    }));

    const newComms: NetworkCommission[] = [];
    const newCommTxs: Transaction[] = [];

    setUsers(prevUsers => {
      let updatedUsers = [...prevUsers];
      let loggedInUserModified = false;
      
      for (const deposit of depsToApprove) {
        const userIndex = updatedUsers.findIndex(u => u.phone === deposit.phone);
        if (userIndex === -1) continue;

        const user = updatedUsers[userIndex];
        updatedUsers[userIndex] = { ...user, balance: user.balance + deposit.amount };

        if (currentUser && currentUser.phone === user.phone) {
          loggedInUserModified = true;
        }

        const uplineSponsor1Code = user.referredBy;
        if (uplineSponsor1Code) {
          const sponsor1Idx = updatedUsers.findIndex(u => u.referralCode === uplineSponsor1Code);
          if (sponsor1Idx !== -1) {
            const comm1 = deposit.amount * 0.10;
            updatedUsers[sponsor1Idx] = { ...updatedUsers[sponsor1Idx], balance: updatedUsers[sponsor1Idx].balance + comm1 };
            const sponsor1 = updatedUsers[sponsor1Idx];
            if (currentUser && currentUser.phone === sponsor1.phone) {
              loggedInUserModified = true;
            }
            newComms.push({ id: `COMM-L1-${Date.now()}-${deposit.id}`, phone: sponsor1.phone, fromPhone: user.phone, fromName: deposit.userName, level: 1, amount: comm1, createdAt: new Date().toISOString() });
            newCommTxs.push({ id: `TX-COMM1-${Date.now()}-${deposit.id}`, phone: sponsor1.phone, type: 'referral_bonus', amount: comm1, status: 'completed', details: `Bónus recomendação Direta (Nível 1 de ${deposit.userName})`, createdAt: new Date().toISOString() });
            
            const uplineSponsor2Code = sponsor1.referredBy;
            if (uplineSponsor2Code) {
              const sponsor2Idx = updatedUsers.findIndex(u => u.referralCode === uplineSponsor2Code);
              if (sponsor2Idx !== -1) {
                const comm2 = deposit.amount * 0.05;
                updatedUsers[sponsor2Idx] = { ...updatedUsers[sponsor2Idx], balance: updatedUsers[sponsor2Idx].balance + comm2 };
                const sponsor2 = updatedUsers[sponsor2Idx];
                if (currentUser && currentUser.phone === sponsor2.phone) {
                  loggedInUserModified = true;
                }
                newComms.push({ id: `COMM-L2-${Date.now()}-${deposit.id}`, phone: sponsor2.phone, fromPhone: user.phone, fromName: deposit.userName, level: 2, amount: comm2, createdAt: new Date().toISOString() });
                newCommTxs.push({ id: `TX-COMM2-${Date.now()}-${deposit.id}`, phone: sponsor2.phone, type: 'referral_bonus', amount: comm2, status: 'completed', details: `Bónus recomendação Rede (Nível 2 de ${deposit.userName})`, createdAt: new Date().toISOString() });

                const uplineSponsor3Code = sponsor2.referredBy;
                if (uplineSponsor3Code) {
                  const sponsor3Idx = updatedUsers.findIndex(u => u.referralCode === uplineSponsor3Code);
                  if (sponsor3Idx !== -1) {
                    const comm3 = deposit.amount * 0.02;
                    updatedUsers[sponsor3Idx] = { ...updatedUsers[sponsor3Idx], balance: updatedUsers[sponsor3Idx].balance + comm3 };
                    const sponsor3 = updatedUsers[sponsor3Idx];
                    if (currentUser && currentUser.phone === sponsor3.phone) {
                      loggedInUserModified = true;
                    }
                    newComms.push({ id: `COMM-L3-${Date.now()}-${deposit.id}`, phone: sponsor3.phone, fromPhone: user.phone, fromName: deposit.userName, level: 3, amount: comm3, createdAt: new Date().toISOString() });
                    newCommTxs.push({ id: `TX-COMM3-${Date.now()}-${deposit.id}`, phone: sponsor3.phone, type: 'referral_bonus', amount: comm3, status: 'completed', details: `Bónus recomendação Rede (Nível 3 de ${deposit.userName})`, createdAt: new Date().toISOString() });
                  }
                }
              }
            }
          }
        }
      }

      if (loggedInUserModified && currentUser) {
        const u = updatedUsers.find(user => user.phone === currentUser.phone);
        if (u) {
          setCurrentUser(prev => prev ? { ...prev, balance: u.balance } : null);
          localStorage.setItem('moneyao_logged_in_user', JSON.stringify(u));
        }
      }

      return updatedUsers;
    });

    if (newComms.length > 0) {
      setCommissions(prev => [...newComms, ...prev]);
    }
    if (newCommTxs.length > 0) {
      setTransactions(prev => [...newCommTxs, ...prev]);
    }
  };

  // Reject Deposit
  const handleRejectDeposit = (depositId: string) => {
    const deposit = deposits.find(d => d.id === depositId);
    if (!deposit) return;

    setDeposits(prev => prev.map(d => {
      if (d.id === depositId) return { ...d, status: 'rejected' };
      return d;
    }));

    // Update pending deposit transaction to failed
    setTransactions(prev => prev.map(t => {
      if (t.phone === deposit.phone && t.type === 'deposit' && t.status === 'pending' && t.amount === deposit.amount) {
        return { ...t, status: 'failed', details: `Depósito Rejeitado (Comprovante Inválido)` };
      }
      return t;
    }));
  };

  // Approve Withdrawal
  const handleApproveWithdrawal = (withdrawalId: string) => {
    const withdr = withdrawals.find(w => w.id === withdrawalId);
    if (!withdr) return;

    setWithdrawals(prev => prev.map(w => {
      if (w.id === withdrawalId) return { ...w, status: 'approved' };
      return w;
    }));

    // Update withdrawal transaction to completed
    setTransactions(prev => prev.map(t => {
      if (t.phone === withdr.phone && t.type === 'withdrawal' && t.status === 'pending' && t.amount === withdr.amount) {
        return { ...t, status: 'completed', details: `Saque Concluído (${withdr.bankName})` };
      }
      return t;
    }));
  };

  // Reject Withdrawal (Refunds User Balance)
  const handleRejectWithdrawal = (withdrawalId: string) => {
    const withdr = withdrawals.find(w => w.id === withdrawalId);
    if (!withdr) return;

    setWithdrawals(prev => prev.map(w => {
      if (w.id === withdrawalId) return { ...w, status: 'rejected' };
      return w;
    }));

    // Refund user balance
    const updatedUsers = users.map(u => {
      if (u.phone === withdr.phone) {
        const newBal = u.balance + withdr.amount;
        if (currentUser && currentUser.phone === withdr.phone) {
          setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
          localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        }
        return { ...u, balance: newBal };
      }
      return u;
    });
    setUsers(updatedUsers);

    // Update transaction to refunded / failed
    setTransactions(prev => prev.map(t => {
      if (t.phone === withdr.phone && t.type === 'withdrawal' && t.status === 'pending' && t.amount === withdr.amount) {
        return { ...t, status: 'refunded', details: `Saque Recusado (Saldo Devolvido)` };
      }
      return t;
    }));
  };

  // Create Gift Code
  const handleCreateGiftCode = (code: string, amount: number, maxUses: number) => {
    const newGc: GiftCode = {
      id: `GC-${Date.now()}`,
      code,
      amount,
      maxUses,
      uses: 0,
      createdAt: new Date().toISOString()
    };
    setGiftCodes(prev => [newGc, ...prev]);
  };

  // Delete Gift Code
  const handleDeleteGiftCode = (id: string) => {
    setGiftCodes(prev => prev.filter(gc => gc.id !== id));
  };

  // Delete User Critical Action
  const handleDeleteUser = (phone: string) => {
    setUsers(prev => prev.filter(u => u.phone !== phone));
    setActivePlans(prev => prev.filter(p => p.phone !== phone));
    setDeposits(prev => prev.filter(d => d.phone !== phone));
    setWithdrawals(prev => prev.filter(w => w.phone !== phone));
    setTransactions(prev => prev.filter(t => t.phone !== phone));
    setCommissions(prev => prev.filter(c => c.phone !== phone && c.fromPhone !== phone));
  };

  // Update User Password
  const handleUpdateUserPassword = (phone: string, newPassword: string) => {
    setUsers(prev => prev.map(u => {
      if (u.phone === phone) {
        return { ...u, password: newPassword };
      }
      return u;
    }));

    // Sync current user session if updating self
    if (currentUser && currentUser.phone === phone) {
      const updatedUser = { ...currentUser, password: newPassword };
      setCurrentUser(updatedUser);
      localStorage.setItem('moneyao_logged_in_user', JSON.stringify(updatedUser));
    }
  };

  // --- ACTION: Fast forward 24 Hours (Daily Yield Distribution) ---
  const handleFastForward24h = () => {
    if (activePlans.filter(p => p.status === 'active').length === 0 && fixedTermInvestments.filter(i => i.status === 'active').length === 0) {
      alert("Avançou +24 horas! (Nenhum plano ou fundo a prazo ativo no momento para processamento). Ative um investimento primeiro!");
      return;
    }

    const currentActivePlans = activePlans.filter(p => p.status === 'active');
    const newTxs: Transaction[] = [];
    const newComms: NetworkCommission[] = [];

    // Fast forward each active plan
    setActivePlans(prev => prev.map(plan => {
      if (plan.status === 'active') {
        const nextDays = plan.daysActive + 1;
        const nextAccumulated = plan.accumulated + plan.dailyReturn;
        
        // Log daily yield transaction
        newTxs.push({
          id: `TX-YIELD-${plan.id}-${nextDays}-${Date.now()}`,
          phone: plan.phone,
          type: 'daily_yield',
          amount: plan.dailyReturn,
          status: 'completed',
          details: `Rendimento Diário ${plan.name} (Dia ${nextDays})`,
          createdAt: new Date().toISOString()
        });

        // Pay the user balance
        setUsers(prevUsers => prevUsers.map(u => {
          if (u.phone === plan.phone) {
            const newBal = u.balance + plan.dailyReturn;
            
            // If it's the current logged in user, update current session
            if (currentUser && currentUser.phone === plan.phone) {
              setCurrentUser(prevLogged => prevLogged ? { ...prevLogged, balance: newBal } : null);
              localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
            }
            
            // Generate sponsor residual commission earnings (FAQ 5 - continuous percentages on yields)
            // Sponsor gets 5% of their downline's daily yield!
            if (u.referredBy) {
              const sponsor = prevUsers.find(s1 => s1.referralCode === u.referredBy);
              if (sponsor) {
                const residual1 = Math.round(plan.dailyReturn * 0.05);
                
                newComms.push({
                  id: `COMM-RES1-${Date.now()}`,
                  phone: sponsor.phone,
                  fromPhone: plan.phone,
                  fromName: u.name,
                  level: 1,
                  amount: residual1,
                  createdAt: new Date().toISOString()
                });

                newTxs.push({
                  id: `TX-RES1-${Date.now()}`,
                  phone: sponsor.phone,
                  type: 'referral_bonus',
                  amount: residual1,
                  status: 'completed',
                  details: `Comissão Rede Residual (5% sobre Rendimento de ${u.name})`,
                  createdAt: new Date().toISOString()
                });

                // Add to sponsor 1 balance
                setTimeout(() => {
                  setUsers(prevUsersSub => prevUsersSub.map(uSub => {
                    if (uSub.phone === sponsor.phone) {
                      const newBalSub = uSub.balance + residual1;
                      if (currentUser && currentUser.phone === sponsor.phone) {
                        setCurrentUser(prevLogged => prevLogged ? { ...prevLogged, balance: newBalSub } : null);
                        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...uSub, balance: newBalSub }));
                      }
                      return { ...uSub, balance: newBalSub };
                    }
                    return uSub;
                  }));
                }, 0);
              }
            }

            return { ...u, balance: newBal };
          }
          return u;
        }));

        return {
          ...plan,
          daysActive: nextDays,
          accumulated: nextAccumulated
        };
      }
      return plan;
    }));

    // Fast forward each active fixed-term investment
    setFixedTermInvestments(prev => prev.map(inv => {
      if (inv.status === 'active') {
        const nextDaysRemaining = inv.daysRemaining - 1;
        if (nextDaysRemaining <= 0) {
          // Finished! Credit user balance with the totalReturn
          setUsers(prevUsers => prevUsers.map(u => {
            if (u.phone === inv.phone) {
              const newBal = u.balance + inv.totalReturn;
              
              if (currentUser && currentUser.phone === inv.phone) {
                setCurrentUser(prevLogged => prevLogged ? { ...prevLogged, balance: newBal } : null);
                localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
              }
              return { ...u, balance: newBal };
            }
            return u;
          }));

          // Create transaction for completed payout
          newTxs.push({
            id: `TX-FT-PAYOUT-${inv.id}-${Date.now()}`,
            phone: inv.phone,
            type: 'daily_yield',
            amount: inv.totalReturn,
            status: 'completed',
            details: `Fundo a Prazo ${inv.durationDays} dias Concluído (Creditado ${inv.totalReturn.toLocaleString('pt-PT')} Kz)`,
            createdAt: new Date().toISOString()
          });

          return {
            ...inv,
            daysRemaining: 0,
            status: 'completed'
          };
        } else {
          return {
            ...inv,
            daysRemaining: nextDaysRemaining
          };
        }
      }
      return inv;
    }));

    if (newTxs.length > 0) {
      setTransactions(prev => [...newTxs, ...prev]);
    }
    if (newComms.length > 0) {
      setCommissions(prev => [...newComms, ...prev]);
    }

    alert(`Avançou +24 horas! Os rendimentos e fundos a prazo ativos foram processados com sucesso. Qualquer plano ou fundo concluído foi creditado na sua carteira.`);
  };

  // If user not authenticated, render Login/Sign up
  if (!currentUser) {
    return (
      <Auth 
        onLogin={handleLogin} 
        users={users} 
        onRegister={handleRegister} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Glow background effects */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-emerald-950/10 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-emerald-950/5 rounded-full blur-3xl pointer-events-none translate-x-1/2 translate-y-1/2" />

      {/* Main navigation */}
      <Navbar 
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        onFastForward={handleFastForward24h}
        isAdminMode={isAdminMode}
        setIsAdminMode={setIsAdminMode}
      />

      {/* Primary container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        <AnimatePresence mode="wait">
          
          {/* Admin panel switch */}
          {(isAdminMode && currentUser.phone === '942691403') ? (
            <motion.div
              key="admin-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AdminPanel 
                currentUser={currentUser}
                users={users}
                deposits={deposits}
                withdrawals={withdrawals}
                giftCodes={giftCodes}
                transactions={transactions}
                onApproveDeposit={handleApproveDeposit}
                onBatchApproveDeposits={handleBatchApproveDeposits}
                onRejectDeposit={handleRejectDeposit}
                onApproveWithdrawal={handleApproveWithdrawal}
                onRejectWithdrawal={handleRejectWithdrawal}
                onCreateGiftCode={handleCreateGiftCode}
                onDeleteGiftCode={handleDeleteGiftCode}
                onDeleteUser={handleDeleteUser}
                onUpdateUserPassword={handleUpdateUserPassword}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`${activeTab}-tab`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && (
                <Dashboard 
                  currentUser={currentUser}
                  activePlans={activePlans.filter(p => p.phone === currentUser.phone)}
                  fixedTermInvestments={fixedTermInvestments.filter(i => i.phone === currentUser.phone)}
                  transactions={transactions}
                  setActiveTab={setActiveTab}
                  onFastForward={handleFastForward24h}
                />
              )}

              {activeTab === 'plans' && (
                <Plans 
                  currentUser={currentUser}
                  activePlans={activePlans.filter(p => p.phone === currentUser.phone)}
                  fixedTermInvestments={fixedTermInvestments.filter(i => i.phone === currentUser.phone)}
                  onPurchasePlan={handlePurchasePlan}
                  onPurchaseFixedTerm={handlePurchaseFixedTerm}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === 'deposits' && (
                <Deposits 
                  currentUser={currentUser}
                  onSubmitDeposit={handleDepositSubmit}
                />
              )}

              {activeTab === 'withdrawals' && (
                <Withdrawals 
                  currentUser={currentUser}
                  activePlans={activePlans.filter(p => p.phone === currentUser.phone)}
                  onSubmitWithdrawal={handleWithdrawalSubmit}
                />
              )}

              {activeTab === 'affiliates' && (
                <Affiliates 
                  currentUser={currentUser}
                  users={users}
                  commissions={commissions}
                />
              )}

              {activeTab === 'support' && (
                <Profile 
                  currentUser={currentUser}
                  onRedeemGift={handleRedeemGiftCode}
                  giftCodes={giftCodes}
                />
              )}
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Footer */}
      <footer className="w-full bg-slate-900/40 border-t border-slate-800/80 py-4 text-center text-[10px] text-slate-500 font-mono relative z-10 select-none">
        <p>© 2026 MoneyAO. Todos os direitos reservados. Licenciado para operação em Angola (WAT, UTC+1).</p>
      </footer>

    </div>
  );
}
