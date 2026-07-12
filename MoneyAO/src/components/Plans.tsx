import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, TrendingUp, Check, X, CreditCard, ChevronRight, Calendar, Sparkles } from 'lucide-react';
import { User, InvestmentPlan, ActivePlan, FixedTermInvestment } from '../types';
import { Zp } from '../data/plans';

interface PlansProps {
  currentUser: User;
  activePlans: ActivePlan[];
  fixedTermInvestments?: FixedTermInvestment[];
  onPurchasePlan: (plan: InvestmentPlan) => void;
  onPurchaseFixedTerm?: (amount: number, durationDays: number, returnPercent: number) => void;
  setActiveTab: (tab: string) => void;
}

export default function Plans({
  currentUser,
  activePlans,
  fixedTermInvestments = [],
  onPurchasePlan,
  onPurchaseFixedTerm,
  setActiveTab
}: PlansProps) {
  const [activePlanType, setActivePlanType] = useState<'daily' | 'fixed_term'>('daily');
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fixed term state
  const [ftTerm, setFtTerm] = useState<number>(30);
  const [ftAmount, setFtAmount] = useState<number>(20000);
  const [showFtConfirm, setShowFtConfirm] = useState<boolean>(false);

  const ftTerms = [
    { days: 30, percent: 50, desc: 'Período Curto' },
    { days: 60, percent: 150, desc: 'Período Médio' },
    { days: 90, percent: 200, desc: 'Período Longo' }
  ];

  const ftAmounts = [20000, 40000, 50000, 100000, 500000, 800000, 1000000];

  const currentFtTermObj = ftTerms.find(t => t.days === ftTerm) || ftTerms[0];
  const calculatedProfit = ftAmount * (currentFtTermObj.percent / 100);
  const calculatedTotal = ftAmount + calculatedProfit;

  const handlePurchaseClick = (plan: InvestmentPlan) => {
    const activeCount = activePlans.filter(p => p.planId === plan.id && p.status === 'active').length;
    if (activeCount >= 5) return; // Limit reached
    if (currentUser.balance < plan.aporte) return; // Insufficient balance
    
    setSelectedPlan(plan);
  };

  const confirmPurchase = () => {
    if (!selectedPlan) return;
    
    onPurchasePlan(selectedPlan);
    setSuccessMsg(`Plano ${selectedPlan.name} ativado com sucesso!`);
    setSelectedPlan(null);
    
    setTimeout(() => {
      setSuccessMsg(null);
    }, 3000);
  };

  const confirmFtPurchase = () => {
    if (currentUser.balance < ftAmount) return;
    if (onPurchaseFixedTerm) {
      onPurchaseFixedTerm(ftAmount, ftTerm, currentFtTermObj.percent);
      setSuccessMsg(`Fundo a Prazo de ${ftTerm} Dias ativado com sucesso!`);
      setShowFtConfirm(false);
      
      setTimeout(() => {
        setSuccessMsg(null);
      }, 3000);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans pb-12 selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Header */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h1 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-400" />
          Planos de Investimento MoneyAO
        </h1>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Selecione a sua categoria de investimento para gerar rentabilidade e multiplicar os seus fundos em Kwanza de forma totalmente automatizada.
        </p>
      </div>

      {successMsg && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium flex items-center gap-2"
        >
          <Check className="h-4 w-4" />
          {successMsg}
        </motion.div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800/80 max-w-md">
        <button
          onClick={() => setActivePlanType('daily')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activePlanType === 'daily'
              ? 'bg-emerald-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          Rendimento Diário
        </button>
        <button
          onClick={() => setActivePlanType('fixed_term')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activePlanType === 'fixed_term'
              ? 'bg-emerald-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          Fundos a Prazo Fixo
        </button>
      </div>

      {activePlanType === 'daily' ? (
        <>
          <div className="text-xs text-slate-400 px-1">
            Cada plano diário rende juros creditados a cada 24 horas na sua carteira. Pode manter até <strong className="text-emerald-400">5 planos ativos de cada categoria</strong> em simultâneo.
          </div>
          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Zp.map((plan) => {
              const activeCount = activePlans.filter(p => p.planId === plan.id && p.status === 'active').length;
              const isLimitReached = activeCount >= 5;
              const isSufficientBalance = currentUser.balance >= plan.aporte;

              return (
                <motion.div
                  key={plan.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className={`rounded-2xl bg-slate-900/40 border p-6 flex flex-col justify-between relative overflow-hidden ${
                    isLimitReached 
                      ? 'border-slate-800/50 opacity-75' 
                      : isSufficientBalance 
                        ? 'border-slate-800 hover:border-emerald-500/40' 
                        : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Highlight background glow */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

                  <div>
                    {/* Card Title & Badges */}
                    <div className="flex justify-between items-center mb-5">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-black text-white tracking-tight">{plan.name}</span>
                        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2 py-0.5 rounded-md font-bold">
                          ~{(plan.dailyReturn / plan.aporte * 100).toFixed(1)}% / dia
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold font-mono bg-slate-950 px-2 py-0.5 rounded-md border border-slate-850">
                        Ativos: {activeCount}/5
                      </span>
                    </div>

                    {/* Main Price */}
                    <div className="mb-6 bg-slate-950 p-4 rounded-xl border border-slate-850">
                      <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Aporte Obrigatório</p>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-black text-white tracking-tight">{plan.aporte.toLocaleString('pt-PT')}</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono">Kz</span>
                      </div>
                    </div>

                    {/* Returns Table */}
                    <div className="space-y-2.5 text-xs mb-8">
                      <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                        <span className="text-slate-400 flex items-center gap-1">Rendimento Diário</span>
                        <span className="font-bold text-emerald-400 font-mono">+{plan.dailyReturn.toLocaleString('pt-PT')} Kz</span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                        <span className="text-slate-400">Rendimento Mensal</span>
                        <span className="font-semibold text-white font-mono">+{plan.monthlyReturn.toLocaleString('pt-PT')} Kz</span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                        <span className="text-slate-400">Retorno em 100 Dias</span>
                        <span className="font-semibold text-white font-mono">+{plan.oneHundredDaysReturn.toLocaleString('pt-PT')} Kz</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="text-slate-400">Rendimento Anual</span>
                        <span className="font-bold text-emerald-500 font-mono">+{plan.annualReturn.toLocaleString('pt-PT')} Kz</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div>
                    {isLimitReached ? (
                      <button
                        disabled
                        className="w-full py-3 rounded-xl text-xs font-bold bg-slate-950 text-slate-600 border border-slate-800 cursor-not-allowed"
                      >
                        Limite de 5/5 Atingido
                      </button>
                    ) : !isSufficientBalance ? (
                      <div className="space-y-2">
                        <button
                          disabled
                          className="w-full py-3 rounded-xl text-xs font-bold bg-slate-950 text-slate-500 border border-slate-850 cursor-not-allowed"
                        >
                          Saldo Insuficiente
                        </button>
                        <button
                          onClick={() => setActiveTab('deposits')}
                          className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/30 transition-all cursor-pointer"
                        >
                          <span>Depositar Kwanza</span>
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handlePurchaseClick(plan)}
                        className="w-full py-3 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
                      >
                        Comprar Plano ({plan.aporte.toLocaleString('pt-PT')} Kz)
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="text-xs text-slate-400 px-1">
            Bloqueie fundos sob custódia e recolha juros acumulados robustos no término do prazo. Os valores de resgate são creditados automaticamente na sua conta MoneyAO.
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Term & Amount Selectors */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1: Term */}
              <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono">1</span>
                  Selecione o Prazo de Bloqueio
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {ftTerms.map((term) => (
                    <button
                      key={term.days}
                      onClick={() => setFtTerm(term.days)}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                        ftTerm === term.days
                          ? 'bg-emerald-500/10 border-emerald-500'
                          : 'bg-slate-950/40 border-slate-850 hover:border-slate-800 hover:bg-slate-950/60'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">{term.desc}</span>
                        <span className="text-lg font-black text-white">{term.days} Dias</span>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xs text-slate-400">Retorno:</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono">+{term.percent}%</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Amount */}
              <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono">2</span>
                  Selecione o Valor do Aporte
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {ftAmounts.map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setFtAmount(amount)}
                      className={`py-3.5 px-3 rounded-xl border font-mono text-xs font-bold transition-all cursor-pointer ${
                        ftAmount === amount
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-lg'
                          : 'bg-slate-950/40 border-slate-850 text-slate-300 hover:border-slate-800 hover:bg-slate-950/60'
                      }`}
                    >
                      {amount.toLocaleString('pt-PT')} Kz
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Dynamic Calculation & Purchase Panel */}
            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between h-fit space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  Resumo do Investimento
                </h3>

                <div className="space-y-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Aporte Selecionado:</span>
                      <span className="font-bold text-white font-mono">{ftAmount.toLocaleString('pt-PT')} Kz</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Prazo de Resgate:</span>
                      <span className="font-bold text-white font-mono">{ftTerm} Dias</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Bónus de Rentabilidade:</span>
                      <span className="font-bold text-emerald-400 font-mono">+{currentFtTermObj.percent}%</span>
                    </div>
                    <div className="flex justify-between text-xs border-t border-slate-800/50 pt-2.5 mt-1 font-semibold">
                      <span className="text-slate-400">Lucro Extra Líquido:</span>
                      <span className="text-emerald-400 font-mono">+{calculatedProfit.toLocaleString('pt-PT')} Kz</span>
                    </div>
                  </div>

                  <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10 space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Total Creditado no Vencimento</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-black text-emerald-400 tracking-tight">{calculatedTotal.toLocaleString('pt-PT')}</span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">Kz</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Os fundos ficam sob custódia e garantia da MoneyAO durante o prazo contratado. Após {ftTerm} dias, o montante total de <strong>{calculatedTotal.toLocaleString('pt-PT')} Kz</strong> será depositado automaticamente no saldo disponível da sua conta.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/50">
                {currentUser.balance < ftAmount ? (
                  <div className="space-y-2">
                    <button
                      disabled
                      className="w-full py-3 rounded-xl text-xs font-bold bg-slate-950 text-slate-500 border border-slate-850 cursor-not-allowed"
                    >
                      Saldo Insuficiente
                    </button>
                    <button
                      onClick={() => setActiveTab('deposits')}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/30 transition-all cursor-pointer"
                    >
                      <span>Depositar Kwanza</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowFtConfirm(true)}
                    className="w-full py-3.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
                  >
                    Ativar Investimento a Prazo
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Confirmation Modals */}
      <AnimatePresence>
        {selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPlan(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 relative z-10 shadow-2xl"
              id="confirm-purchase-modal"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-emerald-400" />
                  <h3 className="font-bold text-white text-base">Confirmar Ativação</h3>
                </div>
                <button
                  onClick={() => setSelectedPlan(null)}
                  className="text-slate-400 hover:text-white rounded-lg p-1 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Tem certeza que deseja comprar e ativar o plano <strong className="text-white">{selectedPlan.name}</strong> por <strong className="text-emerald-400">{selectedPlan.aporte.toLocaleString('pt-PT')} Kz</strong>?
                </p>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Saldo Atual:</span>
                    <span className="text-slate-300 font-mono">{currentUser.balance.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-500">Preço do Plano:</span>
                    <span className="text-rose-400 font-mono">-{selectedPlan.aporte.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between text-xs border-t border-slate-800 pt-2 font-bold">
                    <span className="text-slate-400">Novo Saldo Restante:</span>
                    <span className="text-emerald-400 font-mono">{(currentUser.balance - selectedPlan.aporte).toLocaleString('pt-PT')} Kz</span>
                  </div>
                </div>

                <div className="bg-emerald-500/5 p-3.5 rounded-lg border border-emerald-500/10 flex gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Este plano creditará <strong className="text-emerald-400">+{selectedPlan.dailyReturn.toLocaleString('pt-PT')} Kz</strong> de rendimentos automáticos a cada 24 horas na sua carteira.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setSelectedPlan(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-800 hover:bg-slate-800 text-xs text-slate-400 hover:text-white font-bold cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmPurchase}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-lg shadow-emerald-500/10"
                >
                  Confirmar Compra
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showFtConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFtConfirm(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 relative z-10 shadow-2xl"
              id="confirm-ft-purchase-modal"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-emerald-400" />
                  <h3 className="font-bold text-white text-base">Ativar Fundo a Prazo</h3>
                </div>
                <button
                  onClick={() => setShowFtConfirm(false)}
                  className="text-slate-400 hover:text-white rounded-lg p-1 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Deseja alocar <strong className="text-white">{ftAmount.toLocaleString('pt-PT')} Kz</strong> no Fundo a Prazo de <strong className="text-white">{ftTerm} Dias</strong> com rentabilidade de <strong className="text-emerald-400">+{currentFtTermObj.percent}%</strong>?
                </p>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Saldo Disponível:</span>
                    <span className="text-slate-300 font-mono">{currentUser.balance.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Montante Bloqueado:</span>
                    <span className="text-rose-400 font-mono">-{ftAmount.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-slate-800 pt-2">
                    <span className="text-slate-400">Saldo Restante:</span>
                    <span className="text-emerald-400 font-mono">{(currentUser.balance - ftAmount).toLocaleString('pt-PT')} Kz</span>
                  </div>
                </div>

                <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/10 space-y-2 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-400">Retorno Extra (+{currentFtTermObj.percent}%):</span>
                    <span className="text-emerald-400 font-mono">+{calculatedProfit.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-emerald-500/10 pt-2">
                    <span className="text-emerald-400">Total Creditado Automat. no Fim:</span>
                    <span className="text-emerald-400 font-mono">{calculatedTotal.toLocaleString('pt-PT')} Kz</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-500 leading-normal">
                  Ao confirmar, os seus fundos serão bloqueados por {ftTerm} dias e estarão imunes a perdas ou oscilações. O valor total de {calculatedTotal.toLocaleString('pt-PT')} Kz será creditado automaticamente na sua conta assim que o prazo terminar.
                </p>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowFtConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-800 hover:bg-slate-800 text-xs text-slate-400 hover:text-white font-bold cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmFtPurchase}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-lg shadow-emerald-500/10"
                >
                  Confirmar Investimento
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
