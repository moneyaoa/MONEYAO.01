import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Phone, Lock, User as UserIcon, ShieldCheck, KeyRound } from 'lucide-react';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
  users: User[];
  onRegister: (name: string, phone: string, password: string, refCode?: string) => User | null;
}

export default function Auth({ onLogin, users, onRegister }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [refCode, setRefCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isRecover, setIsRecover] = useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    if (refParam) {
      setRefCode(refParam.toUpperCase());
      setIsLogin(false); // Switch to registration tab
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (isLogin) {
      // Find user
      const user = users.find(u => u.phone === phone);
      if (!user) {
        setError('Número de telefone não registado no sistema.');
        return;
      }
      // Simple mock password verification (we can assume standard match or passwords match for mock)
      // In a real app we'd hash, here we do a simple check. If password is empty or mismatch, show error.
      if (!password) {
        setError('A palavra-passe é obrigatória.');
        return;
      }
      if (user.password && user.password !== password) {
        setError('Palavra-passe incorreta. Por favor, tente novamente.');
        return;
      }
      onLogin(user);
    } else {
      if (!name || !phone || !password) {
        setError('Por favor, preencha todos os campos obrigatórios.');
        return;
      }
      if (phone.length < 9) {
        setError('O número de telefone deve ter pelo menos 9 dígitos.');
        return;
      }

      const newUser = onRegister(name, phone, password, refCode);
      if (newUser) {
        setSuccessMsg('Conta criada com sucesso! A iniciar sessão...');
        setTimeout(() => {
          onLogin(newUser);
        }, 1500);
      } else {
        setError('Este número de telefone já está registado.');
      }
    }
  };

  const handleRecover = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const user = users.find(u => u.phone === phone);
    if (!user) {
      setError('Número de telefone não encontrado.');
      return;
    }

    setSuccessMsg('Instruções de recuperação enviadas! A sua palavra-passe temporária é "123456".');
    setTimeout(() => {
      setIsRecover(false);
      setIsLogin(true);
      setPassword('123456');
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 selection:bg-emerald-500 selection:text-slate-900 font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-emerald-950/20 via-slate-950 to-slate-950 pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-800/80 p-8 shadow-2xl relative z-10"
        id="auth-card"
      >
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-4"
          >
            <ShieldCheck className="h-8 w-8 text-emerald-400" />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">MoneyAO</h1>
          <p className="text-sm text-slate-400">Plataforma Inteligente de Investimentos</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium"
            id="auth-error"
          >
            {error}
          </motion.div>
        )}

        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium"
            id="auth-success"
          >
            {successMsg}
          </motion.div>
        )}

        {isRecover ? (
          <form onSubmit={handleRecover} className="space-y-5">
            <h2 className="text-lg font-bold text-white mb-2">Recuperar Conta</h2>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Informe o seu número de telemóvel registado. Enviaremos um código SMS de recuperação para redefinir o seu acesso.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="tel"
                  required
                  placeholder="9XXXXXXXX"
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/10 active:scale-95 cursor-pointer text-sm"
            >
              Enviar Código de Recuperação
            </button>

            <div className="text-center mt-4">
              <button
                type="button"
                onClick={() => setIsRecover(false)}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
              >
                Voltar ao Login
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Nome Completo</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      required={!isLogin}
                      placeholder="Introduza o seu nome"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="tel"
                  required
                  placeholder="9XXXXXXXX"
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Palavra-passe</label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => setIsRecover(true)}
                    className="text-xs text-slate-500 hover:text-emerald-400 font-medium cursor-pointer"
                  >
                    Esqueceu-se da senha?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm"
                />
              </div>
            </div>

            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Código de Convite (Opcional)</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="EX: REF-1234"
                      value={refCode}
                      onChange={e => setRefCode(e.target.value.toUpperCase())}
                      className="block w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/10 active:scale-95 cursor-pointer text-sm"
            >
              {isLogin ? 'Entrar na Conta' : 'Registar Conta'}
            </button>

            <div className="text-center mt-6">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="text-xs text-slate-400 hover:text-white font-semibold cursor-pointer transition-colors"
              >
                {isLogin ? 'Não tem uma conta? Registe-se' : 'Já tem uma conta? Inicie sessão'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
