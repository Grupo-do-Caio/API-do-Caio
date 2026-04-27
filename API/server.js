const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

const users = {
  'paciente1@unifae.local': {
    password: 'Admin@123'
  }
};

const resetCodes = {};

app.get('/', (req, res) => {
  res.send('API rodando');
});

app.post('/api/v1/auth/login', (req, res) => {
  const { email, password, accessMode, appId } = req.body;

  const user = users[email];

  if (
    user &&
    user.password === password &&
    accessMode === 'APP' &&
    appId === 1
  ) {
    return res.json({
      message: 'Login realizado com sucesso',
      token: 'abc123'
    });
  }

  return res.status(401).json({
    message: 'Email ou senha inválidos'
  });
});

app.post('/api/v1/auth/forgot-password', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      message: 'Email é obrigatório'
    });
  }

  if (!users[email]) {
    return res.status(404).json({
      message: 'Usuário não encontrado'
    });
  }

  const code = Math.random().toString(36).substring(2, 10).toUpperCase();

  resetCodes[email] = {
    code,
    expiresAt: Date.now() + 15 * 60 * 1000
  };

  console.log(`Código de reset para ${email}: ${code}`);

  return res.json({
    message: 'Enviamos um código de 8 caracteres para o e-mail informado.'
  });
});

app.post('/api/v1/auth/reset-password', (req, res) => {
  const { email, code, password, confirmPassword } = req.body;

  if (!email || !code || !password || !confirmPassword) {
    return res.status(400).json({
      message: 'Todos os campos são obrigatórios'
    });
  }

  const user = users[email];
  const reset = resetCodes[email];

  if (!user) {
    return res.status(404).json({
      message: 'Usuário não encontrado'
    });
  }

  if (!reset) {
    return res.status(400).json({
      message: 'Nenhuma solicitação de recuperação encontrada'
    });
  }

  if (Date.now() > reset.expiresAt) {
    delete resetCodes[email];
    return res.status(400).json({
      message: 'Código expirado'
    });
  }

  if (reset.code !== code) {
    return res.status(401).json({
      message: 'Código inválido'
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      message: 'As senhas não coincidem'
    });
  }

  users[email].password = password;

  delete resetCodes[email];

  return res.status(200).json({
    message: 'Senha alterada com sucesso. Faça login com a nova senha.'
  });
});

app.post('/api/v1/auth/consent/accept', (req, res) => {
  const { consentTermId } = req.body;

  if (!consentTermId) {
    return res.status(400).json({
      message: 'consentTermId é obrigatório'
    });
  }

  return res.status(201).json({
    message: 'Consentimento aceito com sucesso.'
  });
});

app.get('/api/v1/auth/apps', (req, res) => {
  return res.json([
    {
      id: 1,
      name: 'Unifae Care - Fisioterapia'
    }
  ]);
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Servidor rodando em http://localhost:3000');
});