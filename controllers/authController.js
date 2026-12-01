const User = require('../models/userModel');
exports.login = (req, res) => req.user ? res.redirect('/home') : res.render('login', { dev: process.env.DEV_LOGIN === 'true', google: !!process.env.GOOGLE_CLIENT_ID });
exports.dev = async (req, res, next) => { // só para testar sem Google
  if (process.env.DEV_LOGIN !== 'true') return res.sendStatus(404);
  const name = String(req.body.name || '').trim().slice(0, 40) || 'Jogador';
  const u = await User.upsertGoogle('dev-' + name.toLowerCase(), name, null, null);
  req.login(u, e => e ? next(e) : res.redirect('/home'));
};
exports.logout = (req, res, next) => req.logout(e => e ? next(e) : res.redirect('/'));
exports.guard = (req, res, next) => req.user ? next() : res.redirect('/');
