require('dotenv').config();
const express = require('express'), session = require('express-session'), path = require('path');
const db = require('./config/db');
const passport = require('./config/passport');
const app = express();
app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', async (req, res) => {
  try { await db.query('SELECT 1'); res.json({ status: 'ok' }); }
  catch (e) { res.status(503).json({ status: 'error' }); }
});
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 864e5, httpOnly: true, sameSite: 'lax', secure: 'auto' }
}));
app.use(passport.initialize()); app.use(passport.session());
app.use((req, res, next) => {
  res.locals.user = req.user; res.locals.flash = req.session.flash; delete req.session.flash;
  res.locals.m = n => '$ ' + Number(n).toLocaleString('pt-BR');
  next();
});
app.use(require('./routes'));
app.use((e, req, res, next) => { console.error(e); req.session.flash = typeof e === 'string' ? e : 'Erro inesperado'; res.redirect(req.get('referer') || '/home'); });

async function start() {
  for (let i = 1; i <= 20; i++) {
    try { await db.query('SELECT 1'); break; }
    catch (e) {
      if (i === 20) { console.error('Falha ao conectar ao MySQL:', e.message); process.exit(1); }
      console.log(`Aguardando MySQL (${i}/20)...`);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => console.log('Jogo da Vida em http://localhost:' + port));
  const stop = () => server.close(() => db.end().finally(() => process.exit(0)));
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}
start();
