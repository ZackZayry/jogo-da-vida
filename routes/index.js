const r = require('express').Router(), passport = require('passport');
const A = require('../controllers/authController'), Rm = require('../controllers/roomController'), B = require('../controllers/bankController');
const w = f => (req, res, next) => Promise.resolve(f(req, res, next)).catch(next); // repassa erros ao handler
r.get('/', A.login);
r.get('/auth/google', (req, res, next) => process.env.GOOGLE_CLIENT_ID ? passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next) : next('Login com Google não configurado'));
r.get('/auth/google/callback', (req, res, next) => process.env.GOOGLE_CLIENT_ID ? passport.authenticate('google', { failureRedirect: '/' })(req, res, next) : next('Login com Google não configurado'), (q, s) => s.redirect('/home'));
r.post('/auth/dev', w(A.dev)); r.get('/logout', A.logout);
r.use(A.guard);
r.get('/home', w(Rm.home)); r.post('/rooms', w(Rm.create)); r.post('/rooms/join', w(Rm.join));
r.use('/rooms/:code', w(Rm.load));
r.get('/rooms/:code', w(Rm.show)); r.post('/rooms/:code/request', w(Rm.request));
r.use('/rooms/:code/bank', B.only);
r.post('/rooms/:code/bank/decide/:id', w(B.decide)); r.post('/rooms/:code/bank/adjust', w(B.adjust));
r.post('/rooms/:code/bank/card', w(B.card)); r.post('/rooms/:code/bank/house', w(B.house));
r.post('/rooms/:code/bank/bankrupt', w(B.bankrupt)); r.post('/rooms/:code/bank/finish', w(B.finish));
module.exports = r;
