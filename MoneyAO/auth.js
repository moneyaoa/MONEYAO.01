/**
 * MoneyAO - Sistema de Autenticação e Registo
 * Desenvolvido para gerir logins, registos e convites (afiliados).
 */

const auth = {
  // Obter utilizador com sessão ativa
  getCurrentUser() {
    try {
      const cached = localStorage.getItem("moneyao_logged_in_user");
      return cached ? JSON.parse(cached) : null;
    } catch (e) {
      console.error("Erro ao ler utilizador logado:", e);
      return null;
    }
  },

  // Efetuar Login
  login(phone, password) {
    if (!phone || !password) {
      return { success: false, message: "Por favor, preencha todos os campos." };
    }

    const users = window.database.getUsers();
    const user = users.find(u => u.phone.trim() === phone.trim());

    if (!user) {
      return { success: false, message: "Número de telefone não registado." };
    }

    if (user.password !== password) {
      return { success: false, message: "Palavra-passe incorreta." };
    }

    // Iniciar sessão
    localStorage.setItem("moneyao_logged_in_user", JSON.stringify(user));
    return { success: true, user };
  },

  // Efetuar Registo de Novo Utilizador
  register(name, phone, password, referralCodeInput) {
    if (!name || !phone || !password) {
      return { success: false, message: "Por favor, preencha todos os campos obrigatórios." };
    }

    const phoneRegex = /^9[1-9][0-9]{7}$/;
    if (!phoneRegex.test(phone)) {
      return { success: false, message: "Número de telefone de Angola inválido. Deve ter 9 dígitos e iniciar com 9." };
    }

    if (password.length < 5) {
      return { success: false, message: "A palavra-passe deve conter pelo menos 5 caracteres." };
    }

    const users = window.database.getUsers();
    
    // Verificar se utilizador já existe
    const exists = users.some(u => u.phone === phone);
    if (exists) {
      return { success: false, message: "Este número de telefone já está registado." };
    }

    // Gerar código único de convite para o novo utilizador (3 letras do nome + 3 números aleatórios)
    const prefix = name.replace(/\s+/g, "").substring(0, 3).toUpperCase();
    const randNum = Math.floor(100 + Math.random() * 900);
    const myReferralCode = `${prefix}${randNum}`;

    // Validar código de convite do padrinho (Upline)
    let referredBy = undefined;
    if (referralCodeInput && referralCodeInput.trim() !== "") {
      const cleanInput = referralCodeInput.trim().toUpperCase();
      const sponsor = users.find(u => u.referralCode.trim().toUpperCase() === cleanInput);
      if (!sponsor) {
        return { success: false, message: "O Código de Convite inserido é inválido ou não existe." };
      }
      referredBy = sponsor.referralCode;
    }

    // Criar novo utilizador
    const newUser = {
      phone: phone.trim(),
      name: name.trim(),
      role: "user",
      balance: 0,
      referralCode: myReferralCode,
      referredBy: referredBy,
      createdAt: new Date().toISOString(),
      password: password
    };

    users.push(newUser);
    window.database.saveUsers(users);

    // Iniciar sessão automaticamente
    localStorage.setItem("moneyao_logged_in_user", JSON.stringify(newUser));
    return { success: true, user: newUser };
  },

  // Encerrar sessão (Logout)
  logout() {
    localStorage.removeItem("moneyao_logged_in_user");
    return true;
  }
};

window.auth = auth; // Torna global para importar
