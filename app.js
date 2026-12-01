require('dotenv').config();
const express = require('express'), session = require('express-session'), path = require('path');
const passport = require('./config/passport');
const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({ secret: process.env.SESSION_SECRET || 'dev', resave: false, saveUninitialized: false, cookie: { maxAge: 30 * 864e5 } }));
app.use(passport.initialize()); app.use(passport.session());
app.use((req, res, next) => {
  res.locals.user = req.user; res.locals.flash = req.session.flash; delete req.session.flash;
  res.locals.m = n => '$ ' + Number(n).toLocaleString('pt-BR');
  next();
});
app.use(require('./routes'));
app.use((e, req, res, next) => { console.error(e); req.session.flash = typeof e === 'string' ? e : 'Erro inesperado'; res.redirect(req.get('referer') || '/home'); });
app.listen(process.env.PORT || 3000, () => console.log('Jogo da Vida em http://localhost:' + (process.env.PORT || 3000)));
