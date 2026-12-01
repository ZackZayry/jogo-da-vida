const Room = require('../models/roomModel'), Game = require('../models/gameModel');
const { R, CARDS } = require('../config/rules');
exports.home = async (req, res) => res.render('home', { rooms: await Room.forUser(req.user.id) });
exports.create = async (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 80); if (!name) throw 'Dê um nome à sala';
  const code = await Room.create(name, req.user.id);
  const room = await Room.byCode(code);
  if (req.body.play) await Game.join(room.id, req.user.id); // banqueiro também joga
  res.redirect('/rooms/' + code);
};
exports.join = async (req, res) => {
  const room = await Room.byCode(req.body.code); if (!room) throw 'Sala não encontrada';
  if (room.status === 'FINISHED') throw 'Esta partida já terminou';
  await Game.join(room.id, req.user.id); res.redirect('/rooms/' + room.code);
};
exports.load = async (req, res, next) => {
  const room = await Room.byCode(req.params.code); if (!room) throw 'Sala não encontrada';
  req.room = room; req.isBank = room.bank_user_id === req.user.id; req.me = await Game.me(room.id, req.user.id);
  if (!req.me && !req.isBank) throw 'Entre na sala pelo código';
  next();
};
exports.show = async (req, res) => {
  const { room, me, isBank } = req;
  const players = await Game.players(room.id);
  res.render('room', { room, me, isBank, players, R, CARDS, jobs: await Game.jobs(),
    pending: isBank ? await Game.pending(room.id) : [], cards: me ? await Game.cards(me.id) : [],
    history: me ? await Game.history(room.id, me.id) : [], ranking: room.status === 'FINISHED' ? await Game.ranking(room.id) : [] });
};
exports.request = async (req, res) => {
  if (!req.me) throw 'Você não está jogando nesta sala'; if (req.room.status === 'FINISHED') throw 'Partida encerrada';
  await Game.request(req.room, req.me, req.body);
  req.session.flash = 'Pedido enviado ao banco'; res.redirect('/rooms/' + req.room.code);
};
