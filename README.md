# Banco do Jogo da Vida
1. `mysql -u root -p < schema.sql`
2. `cp .env.example .env` e preencha (Google: console.cloud.google.com > Credenciais > ID do cliente OAuth; callback `/auth/google/callback`)
3. `npm install && npm start` → http://localhost:3000
Estrutura MVC: models/ (dados e regras de transação), views/ (EJS), controllers/ (fluxo), routes/. Regras do manual em config/rules.js.
