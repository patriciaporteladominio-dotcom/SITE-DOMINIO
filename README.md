# Domínio — Gerador de Dashboards Financeiros

## Como colocar no ar (Railway) — passo a passo

### 1. Crie uma conta gratuita no Railway
Acesse https://railway.app e clique em "Start a New Project".
Pode entrar com sua conta do GitHub (recomendado) ou e-mail.

### 2. Obtenha sua chave da API Anthropic
Acesse https://console.anthropic.com
Clique em "API Keys" → "Create Key"
Copie a chave (começa com "sk-ant-...")

### 3. Suba o projeto no Railway
- No Railway, clique em "Deploy from GitHub repo"
- Faça upload desta pasta como um repositório GitHub, OU
- Use a opção "Deploy from local directory" arrastando esta pasta

### 4. Configure a variável de ambiente
No Railway, vá em seu projeto → "Variables" → "New Variable":
- Nome: ANTHROPIC_API_KEY
- Valor: (cole sua chave aqui)

### 5. Pronto!
O Railway vai gerar um link público (ex: dominio-dashboard.up.railway.app).
Acesse esse link de qualquer computador ou celular.

---

## Estrutura do projeto

```
dominio-app/
├── server.js          ← backend (recebe PDF, chama a IA)
├── package.json       ← dependências Node.js
├── .gitignore
└── public/
    └── index.html     ← o site completo
```

## Observações

- O PDF precisa ser de texto (não imagem escaneada)
- Tamanho máximo: 20MB por arquivo
- A chave da API é cobrada por uso — cada análise consome tokens da Anthropic
