import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Users, UserPlus, Gift, Copy, Check, ShieldCheck, Share2, Award, ChevronRight } from 'lucide-react';
import { User, NetworkCommission } from '../types';

interface AffiliatesProps {
  currentUser: User;
  users: User[];
  commissions: NetworkCommission[];
}

export default function Affiliates({
  currentUser,
  users,
  commissions
}: AffiliatesProps) {
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const inviteLink = `${window.location.origin}${window.location.pathname}?ref=${currentUser.referralCode}`;

  const copyCode = () => {
    navigator.clipboard.writeText(currentUser.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Find users referred by this user (Level 1)
  const level1Users = useMemo(() => {
    return users.filter(u => u.referredBy === currentUser.referralCode);
  }, [users, currentUser.referralCode]);

  // Find users referred by Level 1 users (Level 2)
  const level2Users = useMemo(() => {
    const level1Codes = level1Users.map(u => u.referralCode);
    return users.filter(u => u.referredBy && level1Codes.includes(u.referredBy));
  }, [users, level1Users]);

  // Find users referred by Level 2 users (Level 3)
  const level3Users = useMemo(() => {
    const level2Codes = level2Users.map(u => u.referralCode);
    return users.filter(u => u.referredBy && level2Codes.includes(u.referredBy));
  }, [users, level2Users]);

  // Sum commissions earned by level
  const totalCommissions = useMemo(() => {
    return commissions
      .filter(c => c.phone === currentUser.phone)
      .reduce((sum, c) => sum + c.amount, 0);
  }, [commissions, currentUser.phone]);

  return (
    <div className="space-y-8 animate-fade-in font-sans pb-12 selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Header */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h1 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Users className="h-5 w-5 text-emerald-400" />
          Programa de Afiliados e Rede MoneyAO
        </h1>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Partilhe a MoneyAO com a sua rede de contactos e crie múltiplos canais de ganhos. Receba bónus de recomendação instantâneos e comissões recorrentes em <strong className="text-emerald-400">até 3 níveis de profundidade</strong>.
        </p>
      </div>

      {/* Invitation Links Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Affiliate Code Card */}
        <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <Award className="h-4 w-4 text-emerald-400" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Código de Afiliado</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              O seu código exclusivo serve para identificar os seus convidados diretos quando eles se registam na aplicação de forma manual.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-850 justify-between">
            <span className="text-sm font-mono font-bold text-white tracking-wider">{currentUser.referralCode}</span>
            <button
              onClick={copyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs text-slate-300 hover:text-white font-bold transition-all active:scale-95 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copiado!' : 'Copiar Código'}</span>
            </button>
          </div>
        </div>

        {/* Affiliate Link Card */}
        <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                <Share2 className="h-4 w-4 text-emerald-400" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Link de Convite Exclusivo</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Partilhe este link com os seus contactos nas redes sociais ou WhatsApp. Quem clicar e registar ficará associado à sua rede.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-xl border border-slate-850 justify-between">
            <span className="text-xs font-mono text-slate-400 truncate max-w-[160px] sm:max-w-[200px]">{inviteLink}</span>
            <button
              onClick={copyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs text-slate-300 hover:text-white font-bold transition-all active:scale-95 cursor-pointer shrink-0"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Copiado!' : 'Copiar Link'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Network Stats Bento */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Total Earned */}
        <div className="col-span-2 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Total de Comissões Recebidas</span>
          <div className="flex items-baseline gap-1.5 mt-2">
            <span className="text-3xl font-extrabold text-white">{totalCommissions.toLocaleString('pt-PT')}</span>
            <span className="text-xs font-semibold text-emerald-400 font-mono">Kz</span>
          </div>
          <span className="block text-[9px] text-emerald-400/80 mt-1 italic">Disponível no seu saldo principal</span>
        </div>

        {/* Direct Affiliates (Nivel 1) */}
        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Nível 1 (Diretos)</span>
          <div className="text-2xl font-black text-white mt-2">{level1Users.length}</div>
          <span className="block text-[9px] text-slate-400 mt-1">Gera 10% bónus de aporte</span>
        </div>

        {/* Indirect Affiliates (Nivel 2 & 3) */}
        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Nível 2 & 3 (Rede)</span>
          <div className="text-2xl font-black text-white mt-2">{level2Users.length + level3Users.length}</div>
          <span className="block text-[9px] text-slate-400 mt-1">Gera 5% e 2% bónus</span>
        </div>

      </div>

      {/* Level structures explanations */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-4">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Estrutura de Níveis e Comissões</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Level 1 card */}
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white">1º Nível (Recomendação Direta)</span>
              <span className="text-xs font-black text-emerald-400 font-mono">10%</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Recebe <span className="text-emerald-400 font-bold">10% de bónus imediato</span> sobre os aportes de pessoas trazidas pelo seu link de convite exclusivo.
            </p>
          </div>

          {/* Level 2 card */}
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white">2º Nível (Indicação Indireta)</span>
              <span className="text-xs font-black text-emerald-400 font-mono">5%</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Recebe <span className="text-emerald-400 font-bold">5% de bónus imediato</span> sobre os aportes feitos pelos indicados do seu convidado de 2º nível.
            </p>
          </div>

          {/* Level 3 card */}
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-white">3º Nível (Nível Profundo)</span>
              <span className="text-xs font-black text-emerald-400 font-mono">2%</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Recebe <span className="text-emerald-400 font-bold">2% de bónus imediato</span> sobre os aportes feitos na rede de terceiro escalão da sua recomendação.
            </p>
          </div>

        </div>
      </div>

      {/* Network List */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4">Membros da Minha Equipa Direta ({level1Users.length})</h3>
        
        {level1Users.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <UserPlus className="h-10 w-10 mx-auto text-slate-600 mb-2" />
            <p className="text-xs">Não tem afiliados diretos na sua equipa.</p>
            <p className="text-[9px] text-slate-600 mt-1">Utilize o seu link de convite acima para começar a construir a sua rede e receber bónus!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider text-[9px]">
                  <th className="py-3 px-4 font-bold">Membro</th>
                  <th className="py-3 px-4 font-bold">Telefone</th>
                  <th className="py-3 px-4 font-bold">Data de Registo</th>
                  <th className="py-3 px-4 font-bold text-right">Comissões Geradas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-slate-300">
                {level1Users.map((user) => {
                  const generatedComm = commissions
                    .filter(c => c.phone === currentUser.phone && c.fromPhone === user.phone)
                    .reduce((sum, c) => sum + c.amount, 0);
                  
                  return (
                    <tr key={user.phone} className="hover:bg-slate-850/20">
                      <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] text-emerald-400 font-bold">
                          {user.name.substring(0, 2).toUpperCase()}
                        </div>
                        {user.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-400">{user.phone}</td>
                      <td className="py-3 px-4 text-slate-500">{new Date(user.createdAt).toLocaleDateString('pt-PT')}</td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-400 font-mono">
                        +{generatedComm.toLocaleString('pt-PT')} Kz
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
