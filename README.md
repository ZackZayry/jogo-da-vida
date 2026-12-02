# 🎈 Jogo da Vida — Banco Online

Sistema web para gerenciar o dinheiro do **Jogo da Vida** (Estrela) sem as notas de papel. Um jogador assume o **banco** e controla tudo; os demais entram numa sala pelo código e fazem seus pedidos pelo celular ou computador.

Toda ação que ganha ou tira dinheiro de alguém é um **pedido**: o saldo só muda depois que o banco aprova.

> Projeto de estudo, sem fins comerciais e sem vínculo com a Estrela. As regras seguem o manual do jogo.

## ✨ Funcionalidades

**Jogadores**
- Login com Google (conta salva) e entrada em salas por código de 5 letras
- Conta com saldo, emprego, salário, notas promissórias, filhos, estado civil, ação e apólices
- Pedidos ao banco: dia do pagamento, juros, notas promissórias, seguros, ações, bolsa, casamento, filhos, dia de sorte, apostas, Dia do Juízo, Milionário e Vingança
- Seleção de emprego (faculdade ou negócios) e uso de cartas de riqueza
- Extrato com o status de cada pedido (aguardando, aprovado ou recusado)

**Banco**
- Fila de pedidos pendentes para aprovar ou recusar
- Definição do salário ao aprovar um emprego
- Ajuste manual de saldo com motivo registrado
- Entrega de cartas de riqueza e confirmação de residência
- Falência de jogadores e encerramento da partida com ranking

**Regras aplicadas pelo sistema**
- Valores fixos conforme o manual: o jogador não digita quantias (só a aposta, de $ 1 a $ 24.000)
- Uma apólice de cada tipo, uma ação por jogador, casamento uma única vez
- Seguro de casa só depois que o banco confirma a residência
- Bloqueio de saldo insuficiente
- Pedido reavaliado dentro de uma transação SQL no momento da aprovação
- Ranking final: dinheiro + $ 120.000 por ação + $ 8.000 do seguro de vida

**Interface**
- Visual azul inspirado no jogo, com as cores de cada tipo de casa
- Responsiva: no celular, a tabela do banco vira cartões
- Atualização automática a cada 6 segundos

## 🧰 Tecnologias

Node.js · Express · EJS · MySQL (mysql2) · Passport (Google OAuth 2.0) · express-session

Arquitetura **MVC**.

## 📁 Estrutura

```
jogo-da-vida/
├── app.js                 # Configuração do servidor
├── schema.sql             # Criação do banco MySQL
├── config/
│   ├── db.js              # Pool de conexões
│   ├── passport.js        # Login com Google
│   └── rules.js           # Regras do manual (valores e restrições)
├── models/                # Model: acesso a dados e regras de transação
│   ├── userModel.js
│   ├── roomModel.js
│   └── gameModel.js
├── controllers/           # Controller: fluxo das requisições
│   ├── authController.js
│   ├── roomController.js
│   └── bankController.js
├── routes/index.js        # Rotas
├── views/                 # View: telas EJS
│   ├── partials/
│   ├── login.ejs
│   ├── home.ejs
│   └── room.ejs
└── public/css/style.css   # Estilos
```

## 🚀 Como rodar

**Pré-requisitos:** Node.js 18+ e MySQL 8.

```bash
# 1. Clonar e instalar
git clone https://github.com/SEU-USUARIO/jogo-da-vida.git
cd jogo-da-vida
npm install

# 2. Criar o banco
mysql -u root -p < schema.sql

# 3. Configurar o ambiente
cp .env.example .env
# edite o .env com seus dados

# 4. Iniciar
npm start
```

Abra http://localhost:3000.

### Variáveis de ambiente (`.env`)

| Variável | Descrição |
|---|---|
| `PORT` | Porta do servidor (padrão 3000) |
| `SESSION_SECRET` | Chave longa e aleatória para assinar a sessão |
| `DB_HOST` `DB_USER` `DB_PASS` `DB_NAME` | Conexão com o MySQL |
| `GOOGLE_CLIENT_ID` `GOOGLE_CLIENT_SECRET` | Credenciais OAuth do Google |
| `GOOGLE_CALLBACK_URL` | `http://localhost:3000/auth/google/callback` |
| `DEV_LOGIN` | `true` libera login só com nome, para testes sem Google |

Gerar um `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Configurando o login com Google

1. Acesse o [Google Cloud Console](https://console.cloud.google.com) e crie um projeto.
2. Em **APIs e serviços → Tela de permissão OAuth**, configure o app.
3. Em **Credenciais → Criar credenciais → ID do cliente OAuth**, escolha *Aplicativo da Web*.
4. Em **URIs de redirecionamento autorizados**, adicione `http://localhost:3000/auth/google/callback`.
5. Copie o ID e o segredo para o `.env`.

## 🎮 Como jogar

1. O banqueiro entra, cria a sala e passa o **código** aos jogadores.
2. Cada jogador entra pelo código e começa com **$ 10.000**.
3. O banco entrega uma carta de riqueza a cada jogador e aprova os empregos, definindo os salários.
4. Durante a partida, os jogadores pedem as ações do tabuleiro e o banco aprova ou recusa.
5. O banco encerra a partida e o sistema mostra o ranking.

## ⚠️ Limitações conhecidas

- O manual não informa os salários de Médico, Chef, Advogado, Engenheiro e Publicitário: o banco digita ao aprovar.
- As cartas "dividindo os lucros" e "dividindo a despesa" são aprovadas pelo banco, que move o dinheiro com o ajuste manual.
- Não há troca de banqueiro no meio da partida.

## 🔒 Segurança

- Nunca versione o `.env` (já está no `.gitignore`).
- Desative `DEV_LOGIN` fora do ambiente de desenvolvimento.
- Use um `SESSION_SECRET` diferente em cada ambiente.

## 👤 Autor

Desenvolvido por **Zack**.

---

Jogo da Vida é marca da Estrela. Este projeto é independente e educacional.
