import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'server_db.json');

// Middleware to parse JSON bodies with a generous size limit
app.use(express.json({ limit: '50mb' }));

// Initial mock-up database seed matching exactly the application structures
function getDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: [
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
      ],
      activePlans: [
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
      ],
      fixedTermInvestments: [],
      deposits: [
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
      ],
      withdrawals: [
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
      ],
      giftcodes: [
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
      ],
      transactions: [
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
      ],
      commissions: [
        {
          id: 'COMM-1',
          phone: '942691403',
          fromPhone: '911223344',
          fromName: 'Manuel Francisco',
          level: 1,
          amount: 5000,
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    console.error("Error reading database file, returning default structure:", e);
    return {
      users: [],
      activePlans: [],
      fixedTermInvestments: [],
      deposits: [],
      withdrawals: [],
      giftcodes: [],
      transactions: [],
      commissions: []
    };
  }
}

function saveDatabase(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error("Error writing database file:", e);
  }
}

// Merge logic to combine client modifications with server central state
function mergeCollections<T extends { id?: string; phone?: string; createdAt?: string }>(
  serverCol: T[],
  clientCol: T[],
  key: 'id' | 'phone'
): T[] {
  const map = new Map<string, T>();
  
  // Fill from server copy
  for (const item of serverCol || []) {
    const mapKey = key === 'phone' ? item.phone! : item.id!;
    map.set(mapKey, item);
  }
  
  // Merge client copy
  for (const item of clientCol || []) {
    const mapKey = key === 'phone' ? item.phone! : item.id!;
    if (map.has(mapKey)) {
      const serverItem = map.get(mapKey)!;
      if (key === 'phone') {
        const mergedUser = { ...(serverItem as any), ...(item as any) };
        // Admin permissions are locked on the server side
        if ((serverItem as any).role === 'admin') {
          mergedUser.role = 'admin';
        }
        map.set(mapKey, mergedUser as T);
      } else {
        // Admin actions (approving deposits/withdrawals) should override client states
        const merged = { ...item, ...serverItem };
        map.set(mapKey, merged as T);
      }
    } else {
      map.set(mapKey, item);
    }
  }
  
  return Array.from(map.values());
}

// ---------------- API Routes ----------------

// Get the entire database state
app.get('/api/db/get_all', (req, res) => {
  const db = getDatabase();
  res.json(db);
});

// Synchronize database states and return unified server state
app.post('/api/db/sync', (req, res) => {
  const clientData = req.body;
  const serverDb = getDatabase();

  const mergedDb = {
    users: mergeCollections(serverDb.users, clientData.users, 'phone'),
    activePlans: mergeCollections(serverDb.activePlans, clientData.activePlans, 'id'),
    fixedTermInvestments: mergeCollections(serverDb.fixedTermInvestments, clientData.fixedTermInvestments, 'id'),
    deposits: mergeCollections(serverDb.deposits, clientData.deposits, 'id'),
    withdrawals: mergeCollections(serverDb.withdrawals, clientData.withdrawals, 'id'),
    giftcodes: mergeCollections(serverDb.giftcodes, clientData.giftcodes, 'id'),
    transactions: mergeCollections(serverDb.transactions, clientData.transactions, 'id'),
    commissions: mergeCollections(serverDb.commissions, clientData.commissions, 'id')
  };

  saveDatabase(mergedDb);
  res.json(mergedDb);
});

// Serve MoneyAO static directory natively
app.use('/MoneyAO', express.static(path.join(process.cwd(), 'MoneyAO')));

// Start the server with integrated Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Sincronização centralizada ativa na porta ${PORT}`);
  });
}

startServer();
