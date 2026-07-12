import { User } from '../types';
import { motion } from 'motion/react';
import { 
  TrendingUp, Wallet, Users, HelpCircle, ShieldCheck, 
  User as UserIcon, LogOut, ArrowUpRight, ArrowDownLeft, Clock
} from 'lucide-react';

interface NavbarProps {
  currentUser: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onFastForward: () => void;
  isAdminMode: boolean;
  setIsAdminMode: (mode: boolean) => void;
}

export default function Navbar({
  currentUser,
  activeTab,
  setActiveTab,
  onLogout,
  onFastForward,
  isAdminMode,
  setIsAdminMode
}: NavbarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Painel', icon: Wallet },
    { id: 'plans', label: 'Planos AO', icon: TrendingUp },
    { id: 'deposits', label: 'Depositar', icon: ArrowUpRight },
    { id: 'withdrawals', label: 'Levantamentos', icon: ArrowDownLeft },
    { id: 'affiliates', label: 'Afiliados', icon: Users },
    { id: 'support', label: 'Suporte & FAQ', icon: HelpCircle },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full bg-slate-900/85 backdrop-blur-md border-b border-slate-800 selection:bg-emerald-500 selection:text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-lg font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                MoneyAO
              </span>
              <span className="block text-[9px] text-emerald-400 font-medium -mt-1 font-mono">ANGOLA</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id && !isAdminMode;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setIsAdminMode(false);
                    setActiveTab(item.id);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                    isActive 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40 border border-transparent'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Actions & Profile */}
          <div className="flex items-center gap-3">
            
            {/* Yield Distribution Pill (Only for Admin) */}
            {currentUser.phone === '942691403' && (
              <button
                onClick={onFastForward}
                title="Avançar tempo em 24h para creditar rendimentos diários"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 border border-emerald-500/20 text-emerald-400 hover:from-emerald-500/20 hover:to-emerald-600/20 transition-all font-semibold text-xs active:scale-95 cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5 animate-pulse" />
                <span>Creditar Rendimentos (+24h)</span>
              </button>
            )}

            {/* Admin Switcher Toggle */}
            {currentUser.phone === '942691403' && (
              <button
                onClick={() => setIsAdminMode(!isAdminMode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-bold text-xs cursor-pointer transition-all ${
                  isAdminMode 
                    ? 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20' 
                    : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{isAdminMode ? 'Sair Painel Admin' : 'Painel Admin'}</span>
                <span className="sm:hidden">{isAdminMode ? 'Admin' : 'Admin'}</span>
              </button>
            )}

            {/* User Dropdown Profile Pill */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="hidden lg:block text-right">
                <p className="text-xs font-bold text-white leading-none mb-1">{currentUser.name}</p>
                <p className="text-[10px] text-slate-500 font-mono">{currentUser.phone}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold text-xs">
                {currentUser.name.substring(0, 2).toUpperCase()}
              </div>
              
              <button
                onClick={onLogout}
                className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 rounded-lg transition-colors cursor-pointer"
                title="Sair"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Mobile Tab Bar */}
      <div className="md:hidden flex items-center justify-around bg-slate-900 border-t border-slate-800 py-1 px-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && !isAdminMode;
          return (
            <button
              key={item.id}
              onClick={() => {
                setIsAdminMode(false);
                setActiveTab(item.id);
              }}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-lg text-[9px] font-medium transition-all ${
                isActive 
                  ? 'text-emerald-400' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
