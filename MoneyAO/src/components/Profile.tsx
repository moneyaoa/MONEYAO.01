import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HelpCircle, Gift, Download, HelpCircle as FAQIcon, MessageCircle, 
  Send, Phone, Search, ChevronDown, Check, AlertCircle, RefreshCw
} from 'lucide-react';
import { User, FAQ, GiftCode } from '../types';
import { Kte } from '../data/faqs';

interface ProfileProps {
  currentUser: User;
  onRedeemGift: (code: string) => { success: boolean; amount?: number; error?: string };
  giftCodes: GiftCode[];
}

export default function Profile({
  currentUser,
  onRedeemGift,
  giftCodes
}: ProfileProps) {
  const [giftInput, setGiftInput] = useState('');
  const [giftError, setGiftError] = useState<string | null>(null);
  const [giftSuccess, setGiftSuccess] = useState<string | null>(null);
  const [giftLoading, setGiftLoading] = useState(false);

  const [activeFAQTab, setActiveFAQTab] = useState<'all' | 'deposits' | 'withdrawals' | 'affiliates' | 'general'>('all');
  const [openFAQId, setOpenFAQId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [apkLoading, setApkLoading] = useState(false);
  const [apkDownloaded, setApkDownloaded] = useState(false);

  const handleRedeemGift = (e: React.FormEvent) => {
    e.preventDefault();
    setGiftError(null);
    setGiftSuccess(null);

    const cleanCode = giftInput.toUpperCase().replace(/\s+/g, '');
    if (!cleanCode) return;

    setGiftLoading(true);

    setTimeout(() => {
      const res = onRedeemGift(cleanCode);
      setGiftLoading(false);
      if (res.success && res.amount) {
        setGiftSuccess(`Parabéns! Resgatou +${res.amount.toLocaleString('pt-PT')} Kz com sucesso para a sua carteira!`);
        setGiftInput('');
      } else {
        setGiftError(res.error || 'Código de presente inválido ou já expirado.');
      }
    }, 1200);
  };

  const handleDownloadApk = () => {
    setApkLoading(true);
    setApkDownloaded(false);
    
    setTimeout(() => {
      setApkLoading(false);
      setApkDownloaded(true);
      alert('Download iniciado! O aplicativo oficial (12.4 MB) está sendo descarregado. Se solicitado, ative a opção de instalar fontes desconhecidas para concluir a instalação no seu Android de forma totalmente segura.');
    }, 2000);
  };

  // Filter FAQs
  const filteredFAQs = useMemo(() => {
    return Kte.filter(faq => {
      const matchesTab = activeFAQTab === 'all' || faq.category === activeFAQTab;
      const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [activeFAQTab, searchQuery]);

  return (
    <div className="space-y-8 animate-fade-in font-sans pb-12 selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Upper Grid: Gift redemption and APK Download */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Gift Code Card */}
        <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Resgatar Código de Presente</h3>
              <p className="text-[10px] text-slate-400">Insira o código promocional enviado pelo seu administrador.</p>
            </div>
          </div>

          <form onSubmit={handleRedeemGift} className="space-y-3">
            {giftError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold flex gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{giftError}</span>
              </div>
            )}

            {giftSuccess && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex gap-1.5">
                <Check className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{giftSuccess}</span>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Código Promocional</label>
              <input
                type="text"
                required
                disabled={giftLoading}
                placeholder="EX: CODIGO-PRESENTE-XYZ"
                value={giftInput}
                onChange={e => setGiftInput(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={giftLoading || !giftInput.trim()}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {giftLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Gift className="h-3.5 w-3.5" />}
              <span>{giftLoading ? 'A processar...' : 'Resgatar Presente'}</span>
            </button>
          </form>
        </div>

        {/* APK Download Card */}
        <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Download className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Aplicativo Android Oficial</h3>
                <p className="text-[10px] text-slate-400">Instale a app no seu dispositivo móvel com segurança.</p>
              </div>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed">
              Leve os seus investimentos para qualquer lugar! Descarregue o nosso ficheiro oficial <strong className="text-white">.APK</strong> e aceda à MoneyAO diretamente do ecrã principal do seu smartphone Android.
            </p>
          </div>

          <div className="mt-5">
            <button
              onClick={handleDownloadApk}
              disabled={apkLoading}
              className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl text-xs font-bold bg-slate-950 text-white border border-slate-800 hover:border-slate-700 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {apkLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-400" /> : <Download className="h-3.5 w-3.5 text-emerald-400" />}
              <span>{apkLoading ? 'Descarregar...' : apkDownloaded ? 'Descarregar Novamente (.apk)' : 'Descarregar Aplicativo (.apk)'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Official Community Channels */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4">Canais Sociais e Suporte</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a
            href="https://chat.whatsapp.com/mock-moneyao"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { e.preventDefault(); alert('A redirecionar de forma totalmente segura para o Grupo de Trabalho Oficial do WhatsApp...'); }}
            className="flex items-center gap-3 p-4 bg-slate-950/40 rounded-xl border border-slate-850 hover:border-emerald-500/20 transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500/20 transition-all">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Grupo de Trabalho WhatsApp</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Dicas diárias, códigos bónus e assistência da comunidade.</p>
            </div>
          </a>

          <a
            href="https://t.me/mock-moneyao"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => { e.preventDefault(); alert('A redirecionar de forma totalmente segura para o Canal Oficial do Telegram...'); }}
            className="flex items-center gap-3 p-4 bg-slate-950/40 rounded-xl border border-slate-850 hover:border-emerald-500/20 transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-sky-500/10 flex items-center justify-center text-sky-400 group-hover:bg-sky-500/20 transition-all">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Canal Oficial Telegram</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Alertas de auditoria, comunicados e sorteios da plataforma.</p>
            </div>
          </a>
        </div>
      </div>

      {/* FAQ Accordion Section */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Perguntas Frequentes (FAQ)</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Consulte respostas rápidas sobre depósitos, planos de investimento e levantamentos.</p>
          </div>

          {/* FAQ Search */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Pesquisar ajuda..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs text-white rounded-lg pl-9 pr-4 py-2 w-full sm:w-64 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800/40 pb-4">
          {(['all', 'deposits', 'withdrawals', 'affiliates', 'general'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveFAQTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer ${
                activeFAQTab === tab 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
              }`}
            >
              {tab === 'all' ? 'Ver Todos' :
               tab === 'deposits' ? 'Depósitos' :
               tab === 'withdrawals' ? 'Levantamentos' :
               tab === 'affiliates' ? 'Afiliados' : 'Gerais'}
            </button>
          ))}
        </div>

        {/* FAQs list accordion */}
        <div className="space-y-3">
          {filteredFAQs.length === 0 ? (
            <div className="text-center py-6 text-slate-500 text-xs">
              Nenhum tópico de ajuda correspondente à sua pesquisa.
            </div>
          ) : (
            filteredFAQs.map(faq => {
              const isOpen = openFAQId === faq.id;
              return (
                <div 
                  key={faq.id} 
                  className="bg-slate-950/40 rounded-xl border border-slate-850/60 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFAQId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between p-4 text-left cursor-pointer hover:bg-slate-900/20 transition-colors"
                  >
                    <span className="text-xs font-bold text-white pr-4">{faq.question}</span>
                    <ChevronDown className={`h-4 w-4 text-slate-500 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-185 text-emerald-400' : ''}`} />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="p-4 pt-0 border-t border-slate-900/60 text-xs text-slate-400 leading-relaxed font-normal">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

      </div>

    </div>
  );
}
