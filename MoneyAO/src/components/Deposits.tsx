import React, { useState, useRef, DragEvent } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowUpRight, Landmark, Coins, AlertCircle, 
  Upload, CheckCircle, HelpCircle, FileText, Check, Copy
} from 'lucide-react';
import { User, Deposit } from '../types';

interface DepositsProps {
  currentUser: User;
  onSubmitDeposit: (amount: number, method: 'bank' | 'crypto', bankName: string, txId: string, receiptName: string, receiptUrl: string) => void;
}

export default function Deposits({ currentUser, onSubmitDeposit }: DepositsProps) {
  const [method, setMethod] = useState<'bank' | 'crypto'>('bank');
  const [bank, setBank] = useState('BAI');
  const [amount, setAmount] = useState('8000');
  const [txId, setTxId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const bankAccounts: Record<string, { titular: string; iban: string; isMobile?: boolean }> = {
    'BAI': { titular: "ANTONIO ARMANDO FERNANDO FRANCISCO", iban: "004000003318817710129" },
    'Standard Bank': { titular: "LUIS CALEMBELA", iban: "006001460100381484013" },
    'BFA': { titular: "LUIS CALEMBELA", iban: "000600003345197230118" },
    'BIC': { titular: "LUIS CALEMBELA", iban: "005100002625994110119" }
  };

  const cryptoDetails = {
    titular: "RedotPay",
    rede: "Tron(TRC20)",
    endereco: "TQJJzxfr3J9t9EazaXzc7s1UAfrytkSwXX",
    minimo: "1.00 TRX"
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Extract validation function from source code
  const validateTxId = (id: string, selectBank: string, payMethod: 'bank' | 'crypto') => {
    const code = id.trim().toUpperCase();
    if (!code) {
      return { isValid: false, errorMsg: "O ID da transação é obrigatório.", formatExample: "" };
    }
    if (payMethod === 'crypto') {
      return /^[A-Z0-9]{8,64}$/i.test(code)
        ? { isValid: true, errorMsg: "", formatExample: "Formato verificado com sucesso." }
        : { isValid: false, errorMsg: "ID de transação inválido para Cripto. Deve conter entre 8 a 64 caracteres alfanuméricos.", formatExample: "Exemplo: TX98273645HBA2 ou Hash da blockchain" };
    }

    if (selectBank === "BFA") {
      return /^(FT\d{10,12}|\d{10,16})$/i.test(code)
        ? { isValid: true, errorMsg: "", formatExample: "Formato verificado com sucesso." }
        : { isValid: false, errorMsg: "ID de transação inválido para o Banco BFA. Deve iniciar com FT seguido de 10-12 dígitos ou conter de 10-16 números.", formatExample: "Exemplo: FT2607051234 ou 202610293847" };
    } 
    
    if (selectBank === "BAI") {
      return /^(REF\d{9,13}|BAI\d{8,12}|\d{10,16})$/i.test(code)
        ? { isValid: true, errorMsg: "", formatExample: "Formato verificado com sucesso." }
        : { isValid: false, errorMsg: "ID de transação inválido para o Banco BAI. Deve iniciar com REF, BAI ou ser uma sequência de 10-16 números.", formatExample: "Exemplo: REF9876543210 ou 1048293029182" };
    } 
    
    // Default standard validation for standard Standard Bank/BIC
    return /^[A-Z0-9.\-\/]{8,24}$/i.test(code)
      ? { isValid: true, errorMsg: "", formatExample: "Formato verificado com sucesso." }
      : { isValid: false, errorMsg: "ID de Transação inválido. Deve ter entre 8 a 24 caracteres contendo apenas letras, números, pontos ou hífens.", formatExample: "Exemplo: 987654321 ou 2026.07.05.123" };
  };

  const activeValidation = validateTxId(txId, bank, method);

  // Drag and drop handlers
  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount < 8000) {
      setError("O valor mínimo de depósito é de 8.000 Kz.");
      return;
    }

    if (!txId.trim()) {
      setError("O ID de transação bancária/hash é obrigatório.");
      return;
    }

    if (!activeValidation.isValid) {
      setError(activeValidation.errorMsg);
      return;
    }

    if (!file) {
      setError("É obrigatório fazer o upload do comprovativo de pagamento.");
      return;
    }

    // Convert file to Base64 data URL so it persists and is visible to the admin
    const reader = new FileReader();
    reader.onloadend = () => {
      const receiptUrl = reader.result as string;
      const receiptName = file.name;

      onSubmitDeposit(
        numericAmount,
        method,
        method === 'crypto' ? 'Cripto TRC20' : bank,
        txId.trim().toUpperCase(),
        receiptName,
        receiptUrl
      );

      setSuccess(`O comprovativo de depósito de ${numericAmount.toLocaleString('pt-PT')} Kz foi enviado para validação de forma segura!`);
      setTxId('');
      setFile(null);
    };
    reader.readAsDataURL(file);
  };

  const currentDetails = method === 'crypto' ? cryptoDetails : bankAccounts[bank];

  return (
    <div className="space-y-8 animate-fade-in font-sans pb-12 selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Header */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h1 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <ArrowUpRight className="h-5 w-5 text-emerald-400" />
          Depositar Saldo Kwanza (Kz)
        </h1>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Efetue transferências bancárias ou depósitos cripto para as nossas contas oficiais indicadas abaixo. Certifique-se de preencher o formulário anexando o comprovativo correto. O saldo será adicionado após aprovação manual.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (Span 2) - Guide and accounts */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Method selector */}
          <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-950 rounded-xl border border-slate-850">
            <button
              onClick={() => {
                setMethod('bank');
                setTxId('');
              }}
              className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                method === 'bank' 
                  ? 'bg-slate-900 text-white shadow-md border border-slate-800' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Landmark className="h-4 w-4 text-emerald-400" />
              <span>Transferência Bancária / Carteiras</span>
            </button>
            <button
              onClick={() => {
                setMethod('crypto');
                setTxId('');
              }}
              className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                method === 'crypto' 
                  ? 'bg-slate-900 text-white shadow-md border border-slate-800' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Coins className="h-4 w-4 text-emerald-400" />
              <span>Criptomoedas TRC20</span>
            </button>
          </div>

          {/* Bank / account detail card */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-6">
            
            {method === 'bank' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Conta Bancária Destinatária</h3>
                  
                  {/* Bank selector */}
                  <select
                    value={bank}
                    onChange={e => {
                      setBank(e.target.value);
                      setTxId('');
                    }}
                    className="bg-slate-950 border border-slate-800 text-slate-300 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-emerald-500 transition-colors"
                  >
                    <option value="BAI">Banco BAI</option>
                    <option value="Standard Bank">Standard Bank</option>
                    <option value="BFA">Banco BFA</option>
                    <option value="BIC">Banco BIC</option>
                  </select>
                </div>

                <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 space-y-4 font-sans text-xs">
                  <div className="flex flex-col gap-1">
                    <span className="text-slate-500 uppercase text-[9px] font-semibold tracking-wider">Banco / Serviço</span>
                    <span className="text-white font-bold text-sm flex items-center gap-1.5">
                      <Landmark className="h-4 w-4 text-emerald-400" />
                      {bank}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 border-t border-slate-900 pt-3">
                    <span className="text-slate-500 uppercase text-[9px] font-semibold tracking-wider">Titular da Conta</span>
                    <span className="text-white font-bold">{bankAccounts[bank].titular}</span>
                  </div>

                  <div className="flex justify-between items-end border-t border-slate-900 pt-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-500 uppercase text-[9px] font-semibold tracking-wider">
                        IBAN
                      </span>
                      <span className="text-white font-bold font-mono tracking-wide text-xs">
                        {bankAccounts[bank].iban}
                      </span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(bankAccounts[bank].iban)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] text-slate-400 hover:text-white transition-all cursor-pointer font-semibold active:scale-95"
                    >
                      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-lg bg-amber-500/5 border border-amber-500/15 p-3 flex gap-2.5">
                  <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Certifique-se de transferir o <strong className="text-white">valor exato</strong>. Transações efetuadas para IBANs antigos ou com dados incorretos não serão qualificadas para aprovação automática. O prazo de aprovação é de <strong className="text-amber-400">30 min a 2 horas</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Endereço de Cripto Destinatário</h3>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2 py-0.5 rounded-full font-bold">
                    USDT / TRX TRC20
                  </span>
                </div>

                <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 space-y-4 font-sans text-xs">
                  <div className="flex flex-col gap-1">
                    <span className="text-slate-500 uppercase text-[9px] font-semibold tracking-wider">Rede</span>
                    <span className="text-white font-bold flex items-center gap-1.5">
                      <Coins className="h-4 w-4 text-emerald-400" />
                      {cryptoDetails.rede}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 border-t border-slate-900 pt-3">
                    <span className="text-slate-500 uppercase text-[9px] font-semibold tracking-wider">Titular</span>
                    <span className="text-white font-bold">{cryptoDetails.titular}</span>
                  </div>

                  <div className="flex justify-between items-end border-t border-slate-900 pt-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-500 uppercase text-[9px] font-semibold tracking-wider">Endereço TRC20</span>
                      <span className="text-white font-bold font-mono tracking-wide text-[10px] select-all break-all">
                        {cryptoDetails.endereco}
                      </span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(cryptoDetails.endereco)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-[10px] text-slate-400 hover:text-white transition-all cursor-pointer font-semibold active:scale-95 shrink-0"
                    >
                      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-lg bg-amber-500/5 border border-amber-500/15 p-3 flex gap-2.5">
                  <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Envie apenas USDT ou TRX através da rede <strong className="text-white">Tron (TRC20)</strong>. O envio para outras redes ou moedas resultará na perda definitiva dos fundos. Mínimo: <strong className="text-emerald-400">{cryptoDetails.minimo}</strong>.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Form Panel) */}
        <div>
          <form onSubmit={handleSubmit} className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-5">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Comprovativo de Depósito</h3>

            {error && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                {success}
              </div>
            )}

            {/* Amount Field */}
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Valor do Depósito (Kz)
              </label>
              <input
                type="number"
                required
                min="8000"
                placeholder="Ex: 8000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="block w-full px-3.5 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono"
              />
              <span className="block text-[9px] text-slate-500 mt-1 italic">Mínimo obrigatório: 8.000 Kz.</span>
            </div>

            {/* Transaction ID Field */}
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                ID da Transação / HASH do Comprovante
              </label>
              <input
                type="text"
                required
                placeholder={method === 'crypto' ? 'EX: TX98273645HBA2' : 'EX: FT2607051234'}
                value={txId}
                onChange={e => setTxId(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                className="block w-full px-3.5 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono uppercase"
              />

              {/* Real-time regex verification view box */}
              {txId.trim() && (
                <div className={`mt-2 p-2.5 rounded-lg text-[10px] border ${
                  activeValidation.isValid 
                    ? 'bg-emerald-500/5 text-emerald-400 border-emerald-500/10' 
                    : 'bg-rose-500/5 text-rose-400 border-rose-500/10'
                }`}>
                  <p className="font-semibold flex items-center gap-1 leading-normal">
                    {activeValidation.isValid ? '✓ ID de Transação válido para processamento' : `✗ ${activeValidation.errorMsg}`}
                  </p>
                  {activeValidation.formatExample && (
                    <p className="text-[9px] text-slate-400 mt-1 font-sans italic">
                      {activeValidation.formatExample}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Drag and Drop File Upload Zone */}
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Anexar Foto ou PDF do Comprovante
              </label>

              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={handleButtonClick}
                className={`w-full p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  dragActive 
                    ? 'border-emerald-500 bg-emerald-500/5' 
                    : file 
                      ? 'border-emerald-500/50 bg-slate-950/30' 
                      : 'border-slate-800 hover:border-slate-700 bg-slate-950/20'
                }`}
                id="receipt-dropzone"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt,.zip,.rar"
                  className="hidden"
                />

                {file ? (
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white max-w-[200px] truncate mx-auto">{file.name}</p>
                      <p className="text-[9px] text-slate-500 font-mono mt-0.5">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="text-[9px] text-rose-400 hover:text-rose-300 font-semibold underline cursor-pointer"
                    >
                      Remover Ficheiro
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto text-slate-400">
                      <Upload className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-300">Arraste o ficheiro ou clique para selecionar</p>
                      <p className="text-[9px] text-slate-500 mt-1">Formatos suportados: PNG, JPG, JPEG, PDF. Limite: 10MB</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
            >
              Confirmar e Enviar Depósito
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
