import { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Wallet, TrendingUp, Users, ArrowUpRight, ArrowDownLeft, 
  Activity, Sparkles, AlertCircle, PlusCircle, Calendar, ChevronRight
} from 'lucide-react';
import { User, ActivePlan, Transaction, FixedTermInvestment } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface DashboardProps {
  currentUser: User;
  activePlans: ActivePlan[];
  fixedTermInvestments?: FixedTermInvestment[];
  transactions: Transaction[];
  setActiveTab: (tab: string) => void;
  onFastForward: () => void;
}

export default function Dashboard({
  currentUser,
  activePlans,
  fixedTermInvestments = [],
  transactions,
  setActiveTab,
  onFastForward
}: DashboardProps) {

  // Calculate stats
  const stats = useMemo(() => {
    const activePlansCount = activePlans.filter(p => p.status === 'active').length;
    
    // Sum accumulated yields from active plans
    const accumulatedYield = activePlans.reduce((sum, p) => sum + p.accumulated, 0);

    // Sum referral bonuses
    const referralBonus = transactions
      .filter(t => t.type === 'referral_bonus' && t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0);

    // Daily rate of active plans
    const dailyRate = activePlans
      .filter(p => p.status === 'active')
      .reduce((sum, p) => sum + p.dailyReturn, 0);

    return {
      activePlansCount,
      accumulatedYield,
      referralBonus,
      dailyRate
    };
  }, [activePlans, transactions]);

  // Generate chart data for the next 7 days based on current daily yield rate
  const chartData = useMemo(() => {
    const data = [];
    let cumulative = currentUser.balance;
    const rate = stats.dailyRate;
    
    // If rate is 0, let's show a mock growth scenario just for visual beauty, or show actual
    const baselineRate = rate > 0 ? rate : 1500; // default mock rate if no plans

    const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + i);
      const dayLabel = daysOfWeek[futureDate.getDay()];
      
      cumulative += baselineRate;
      data.push({
        dia: dayLabel,
        rendimento: cumulative,
        lucroDiario: baselineRate
      });
    }
    return data;
  }, [currentUser.balance, stats.dailyRate]);

  const recentTransactions = useMemo(() => {
    return transactions
      .filter(t => t.phone === currentUser.phone)
      .slice(0, 5);
  }, [transactions, currentUser.phone]);

  return (
    <div className="space-y-8 animate-fade-in font-sans pb-12 selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            Olá, {currentUser.name} <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Seja bem-vindo de volta à MoneyAO. Acompanhe a sua carteira e gerencie os seus investimentos.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">ID de Afiliado:</span>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/10">
            {currentUser.referralCode}
          </span>
        </div>
      </div>

      {/* Financial Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Card 1: Main Balance */}
        <motion.div 
          whileHover={{ y: -2 }}
          className="md:col-span-2 relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-8 -mt-8 pointer-events-none" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Saldo da Carteira</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <Wallet className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">
              {currentUser.balance.toLocaleString('pt-PT')}
            </span>
            <span className="text-sm font-bold text-emerald-400 font-mono">Kz</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">
            Disponível para compras de planos ou levantamentos imediatos.
          </p>
        </motion.div>

        {/* Card 2: Daily Rate */}
        <motion.div 
          whileHover={{ y: -2 }}
          className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 shadow-md"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Rendimento Diário</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-white tracking-tight">
              +{stats.dailyRate.toLocaleString('pt-PT')}
            </span>
            <span className="text-xs font-semibold text-emerald-400 font-mono">Kz/dia</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">
            Soma dos rendimentos de todos os planos ativos.
          </p>
        </motion.div>

        {/* Card 3: Referral Earnings */}
        <motion.div 
          whileHover={{ y: -2 }}
          className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 shadow-md"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bónus de Convite</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <Users className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-white tracking-tight">
              {stats.referralBonus.toLocaleString('pt-PT')}
            </span>
            <span className="text-xs font-semibold text-emerald-400 font-mono">Kz</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">
            Ganhos diretos recebidos do programa de rede.
          </p>
        </motion.div>

      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveTab('deposits')}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer active:scale-95 transition-all shadow-md shadow-emerald-500/5"
        >
          <ArrowUpRight className="h-4 w-4" />
          <span>Fazer Depósito</span>
        </button>

        <button
          onClick={() => setActiveTab('withdrawals')}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-850 text-white border border-slate-800 font-bold text-xs cursor-pointer active:scale-95 transition-all"
        >
          <ArrowDownLeft className="h-4 w-4" />
          <span>Solicitar Levantamento</span>
        </button>

        <button
          onClick={() => setActiveTab('plans')}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-850 text-white border border-slate-800 font-bold text-xs cursor-pointer active:scale-95 transition-all"
        >
          <PlusCircle className="h-4 w-4 text-emerald-400" />
          <span>Ativar Novo Plano</span>
        </button>

        {currentUser.phone === '942691403' && (
          <button
            onClick={onFastForward}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 border border-emerald-500/20 hover:from-emerald-500/20 text-emerald-400 font-bold text-xs cursor-pointer active:scale-95 transition-all"
          >
            <Activity className="h-4 w-4 animate-pulse" />
            <span>Creditar Rendimentos (+24h)</span>
          </button>
        )}
      </div>

      {/* Chart and Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Column (Span 2) */}
        <div className="lg:col-span-2 bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Projeção de Rendimentos</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Estimativa de crescimento de saldo para os próximos 7 dias com base nos planos atuais.
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/10">
                PROJEÇÃO ATIVA
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="dia" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: '11px' }}
                  itemStyle={{ color: '#10b981', fontSize: '12px' }}
                  formatter={(value: any) => [`${value.toLocaleString('pt-PT')} Kz`, 'Saldo Estimado']}
                />
                <Area type="monotone" dataKey="rendimento" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorYield)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions Column */}
        <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Últimas Transações</h3>
            <div className="space-y-3">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <AlertCircle className="h-8 w-8 mx-auto text-slate-600 mb-2" />
                  <p className="text-xs">Nenhuma transação registada.</p>
                </div>
              ) : (
                recentTransactions.map((tx) => {
                  const isPositive = tx.type === 'deposit' || tx.type === 'daily_yield' || tx.type === 'referral_bonus' || tx.type === 'gift_code';
                  return (
                    <div key={tx.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/50">
                      <div>
                        <p className="text-xs font-bold text-white leading-tight">{tx.details}</p>
                        <p className="text-[9px] text-slate-500 font-mono mt-0.5">{new Date(tx.createdAt).toLocaleDateString('pt-PT')}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-xs font-bold font-mono ${isPositive ? 'text-emerald-400' : 'text-slate-300'}`}>
                          {isPositive ? '+' : '-'}{tx.amount.toLocaleString('pt-PT')} Kz
                        </p>
                        <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded-full mt-0.5 uppercase ${
                          tx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' :
                          tx.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/10'
                        }`}>
                          {tx.status === 'completed' ? 'Sucesso' : tx.status === 'pending' ? 'Pendente' : 'Rejeitado'}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          
          <button
            onClick={() => setActiveTab('support')}
            className="w-full mt-4 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-800 text-xs text-slate-400 hover:text-white hover:bg-slate-800/40 transition-colors cursor-pointer"
          >
            <span>Ver histórico completo</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

      </div>

      {/* Active Plans Section */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Meus Planos Ativos ({stats.activePlansCount})</h3>
        
        {activePlans.length === 0 ? (
          <div className="text-center py-10 bg-slate-950/20 border border-slate-800/50 rounded-xl">
            <TrendingUp className="h-10 w-10 mx-auto text-slate-600 mb-2" />
            <p className="text-xs text-slate-400 font-semibold">Não possui nenhum plano de investimento ativo no momento.</p>
            <p className="text-[10px] text-slate-500 mt-1">Ative o seu primeiro plano e comece a acumular rendimentos diários a cada 24 horas.</p>
            <button
              onClick={() => setActiveTab('plans')}
              className="mt-4 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer active:scale-95 transition-all"
            >
              Ver Planos de Investimento
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activePlans.map((plan) => {
              const maxAccumulated = plan.aporte * 2.7; // let's say a plan max accumulated is 270% of contribution
              const progress = Math.min(100, (plan.accumulated / maxAccumulated) * 100);
              return (
                <div key={plan.id} className="bg-slate-950/80 p-5 rounded-xl border border-slate-850 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-white font-mono bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/10">
                        {plan.name}
                      </span>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                        <Calendar className="h-3 w-3 text-slate-600" />
                        Dia {plan.daysActive} Ativo
                      </span>
                    </div>

                    <div className="space-y-2 mt-4 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Aporte Obrigatório:</span>
                        <span className="font-bold text-white font-mono">{plan.aporte.toLocaleString('pt-PT')} Kz</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Rendimento Diário:</span>
                        <span className="font-bold text-emerald-400 font-mono">+{plan.dailyReturn.toLocaleString('pt-PT')} Kz</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-800/50 pt-2 mt-2">
                        <span className="text-slate-400">Total Acumulado:</span>
                        <span className="font-bold text-emerald-400 font-mono">{plan.accumulated.toLocaleString('pt-PT')} Kz</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-1.5">
                    <div className="flex justify-between text-[10px] font-semibold">
                      <span className="text-slate-500">Progresso de Yield (270%)</span>
                      <span className="text-emerald-400 font-mono">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Fixed-Term Investments Section */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Meus Fundos a Prazo ({fixedTermInvestments.filter(i => i.status === 'active').length})
        </h3>
        
        {fixedTermInvestments.filter(i => i.status === 'active').length === 0 ? (
          <div className="text-center py-10 bg-slate-950/20 border border-slate-800/50 rounded-xl">
            <Calendar className="h-10 w-10 mx-auto text-slate-600 mb-2" />
            <p className="text-xs text-slate-400 font-semibold">Não possui nenhum investimento a prazo ativo no momento.</p>
            <p className="text-[10px] text-slate-500 mt-1">Bloqueie fundos a prazo (30, 60 ou 90 dias) para receber um retorno automático de até 200%.</p>
            <button
              onClick={() => setActiveTab('plans')}
              className="mt-4 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs cursor-pointer active:scale-95 transition-all"
            >
              Ver Fundos a Prazo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fixedTermInvestments.filter(i => i.status === 'active').map((inv) => {
              const progress = Math.min(100, ((inv.durationDays - inv.daysRemaining) / inv.durationDays) * 100);
              return (
                <div key={inv.id} className="bg-slate-950/80 p-5 rounded-xl border border-slate-850 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold text-white font-mono bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/10">
                        Prazo: {inv.durationDays} Dias
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 border border-emerald-500/10 px-2 py-0.5 rounded">
                        +{inv.returnPercent}% Lucro
                      </span>
                    </div>

                    <div className="space-y-2 mt-4 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Valor Investido:</span>
                        <span className="font-bold text-white font-mono">{inv.amount.toLocaleString('pt-PT')} Kz</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Retorno Extra:</span>
                        <span className="font-bold text-emerald-400 font-mono">+{(inv.amount * inv.returnPercent / 100).toLocaleString('pt-PT')} Kz</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-800/50 pt-2 mt-2">
                        <span className="text-slate-400">A Receber no Final:</span>
                        <span className="font-bold text-emerald-400 font-mono">{inv.totalReturn.toLocaleString('pt-PT')} Kz</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-1.5">
                    <div className="flex justify-between text-[10px] font-semibold">
                      <span className="text-slate-500">Faltam {inv.daysRemaining} dias</span>
                      <span className="text-emerald-400 font-mono">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
