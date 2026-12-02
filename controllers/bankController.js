const Game = require('../models/gameModel'), Room = require('../models/roomModel');
const { CARDS } = require('../config/rules');
const back = (req, res, msg) => { if (msg) req.session.flash = msg; res.redirect('/rooms/' + req.room.code); };
exports.only = (req, res, next) => {
  if (!req.isBank) return res.status(403).send('Somente o banco');
  if (req.room.status === 'FINISHED') return next('Partida já encerrada');
  next();
};
exports.decide = async (req, res) => back(req, res, await Game.decide(req.room.id, +req.params.id, req.body.action === 'approve', req.body.salary));
exports.adjust = async (req, res) => {
  const a = parseInt(req.body.amount, 10); if (!a) throw 'Informe um valor';
  back(req, res, await Game.bankAdjust(req.room, +req.body.player_id, a, String(req.body.note || 'Ajuste do banco').slice(0, 160)));
};
exports.card = async (req, res) => { if (!CARDS[req.body.type]) throw 'Carta inválida'; await Game.grantCard(req.room.id, +req.body.player_id, req.body.type); back(req, res, 'Carta entregue'); };
exports.house = async (req, res) => { await Game.setFlag(req.room.id, +req.body.player_id, 'has_house', req.body.value === '1' ? 1 : 0); back(req, res); };
exports.bankrupt = async (req, res) => { await Game.setFlag(req.room.id, +req.body.player_id, 'bankrupt', 1); back(req, res, 'Jogador falido'); };
exports.finish = async (req, res) => { await Room.finish(req.room.id); back(req, res, 'Partida encerrada'); };
