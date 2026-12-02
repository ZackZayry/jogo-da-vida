const db = require('../config/db');
const { evaluate } = require('../config/rules');
const q = async (sql, a) => (await db.query(sql, a))[0];
exports.jobs = () => q('SELECT * FROM jobs ORDER BY path DESC,name');
exports.players = rid => q('SELECT p.*,u.name,j.name job_name FROM players p JOIN users u ON u.id=p.user_id LEFT JOIN jobs j ON j.id=p.job_id WHERE p.room_id=? ORDER BY p.id', [rid]);
exports.me = async (rid, uid) => (await q('SELECT * FROM players WHERE room_id=? AND user_id=?', [rid, uid]))[0];
exports.cards = pid => q('SELECT * FROM wealth_cards WHERE player_id=? AND used=0', [pid]);
exports.pending = rid => q("SELECT t.*,u.name pname,j.name job_name,j.default_salary,tu.name tname,wc.type card_type FROM transactions t JOIN players p ON p.id=t.player_id JOIN users u ON u.id=p.user_id LEFT JOIN jobs j ON j.id=t.job_id LEFT JOIN players tp ON tp.id=t.target_id LEFT JOIN users tu ON tu.id=tp.user_id LEFT JOIN wealth_cards wc ON wc.id=t.card_id WHERE t.room_id=? AND t.status='PENDING' ORDER BY t.id", [rid]);
exports.history = (rid, pid) => q('SELECT t.*,j.name job_name,wc.type card_type,tu.name tname FROM transactions t LEFT JOIN jobs j ON j.id=t.job_id LEFT JOIN wealth_cards wc ON wc.id=t.card_id LEFT JOIN players tp ON tp.id=t.target_id LEFT JOIN users tu ON tu.id=tp.user_id WHERE t.room_id=? AND t.player_id=? ORDER BY t.id DESC LIMIT 12', [rid, pid]);
exports.ranking = rid => q('SELECT u.name, p.bankrupt, (p.balance + p.stocks*120000 + p.ins_life*8000) total FROM players p JOIN users u ON u.id=p.user_id WHERE p.room_id=? ORDER BY p.bankrupt, total DESC', [rid]);
exports.join = (rid, uid) => db.query('INSERT IGNORE INTO players(room_id,user_id) VALUES(?,?)', [rid, uid]);
exports.grantCard = async (rid, pid, type) => {
  if (!(await q('SELECT id FROM players WHERE id=? AND room_id=?', [pid, rid])).length) throw 'Jogador inválido nesta sala';
  return db.query('INSERT INTO wealth_cards(player_id,type) VALUES(?,?)', [pid, type]);
};
exports.setFlag = (rid, pid, col, val) => db.query(`UPDATE players SET ${col}=? WHERE id=? AND room_id=?`, [val, pid, rid]);

// Jogador cria um PEDIDO; o saldo só muda quando o banco aprova.
exports.request = async (room, player, { type, qty, job_id, target_id, card_id }) => {
  const others = (await q('SELECT COUNT(*) n FROM players WHERE room_id=? AND bankrupt=0 AND id<>?', [room.id, player.id]))[0].n;
  let amount = 0;
  if (type === 'JOB') { if (!(await q('SELECT id FROM jobs WHERE id=?', [job_id])).length) throw 'Emprego inválido'; }
  else if (type === 'REVENGE') {
    if (!target_id || +target_id === player.id) throw 'Escolha um adversário';
    if (!(await q('SELECT id FROM players WHERE id=? AND room_id=? AND bankrupt=0', [target_id, room.id])).length) throw 'Adversário inválido ou falido';
    amount = 200000;
  }
  else if (type === 'CARD_USE') { if (!(await q('SELECT id FROM wealth_cards WHERE id=? AND player_id=? AND used=0', [card_id, player.id])).length) throw 'Carta inválida'; }
  else { const r = evaluate(type, player, others, +qty || 0); if (r.err) throw r.err; amount = r.amount; }
  await db.query('INSERT INTO transactions(room_id,player_id,target_id,job_id,card_id,type,qty,amount) VALUES(?,?,?,?,?,?,?,?)',
    [room.id, player.id, target_id || null, job_id || null, card_id || null, type, +qty || null, amount]);
};

// O banco decide. Tudo é reavaliado na aprovação, dentro de uma transação SQL.
exports.decide = async (roomId, id, approve, salary) => {
  const c = await db.getConnection();
  try {
    await c.beginTransaction();
    const [[t]] = await c.query("SELECT * FROM transactions WHERE id=? AND room_id=? AND status='PENDING' FOR UPDATE", [id, roomId]);
    if (!t) throw 'Pedido já decidido';
    let status = approve ? 'APPROVED' : 'REJECTED', note = approve ? t.note : 'Recusado pelo banco';
    if (approve) {
      const [[p]] = await c.query('SELECT * FROM players WHERE id=? AND room_id=? FOR UPDATE', [t.player_id, roomId]);
      if (!p) throw 'Jogador não encontrado';
      if (t.type === 'JOB') {
        const [[j]] = await c.query('SELECT * FROM jobs WHERE id=?', [t.job_id]);
        const s = parseInt(salary, 10) || j.default_salary; if (!s || s <= 0) throw 'Informe um salário válido para este emprego';
        await c.query('UPDATE players SET job_id=?,salary=? WHERE id=?', [j.id, s, p.id]);
      } else if (t.type === 'CARD_USE') {
        const [[card]] = await c.query('SELECT * FROM wealth_cards WHERE id=? AND player_id=? FOR UPDATE', [t.card_id, p.id]);
        if (!card || card.used) { status = 'REJECTED'; note = 'Carta já utilizada ou inválida'; }
        else await c.query('UPDATE wealth_cards SET used=1 WHERE id=?', [t.card_id]);
      } else if (t.type === 'REVENGE') {
        const [[v]] = await c.query('SELECT * FROM players WHERE id=? AND room_id=? FOR UPDATE', [t.target_id, roomId]);
        if (!v || v.bankrupt) { status = 'REJECTED'; note = 'Adversário inválido ou falido'; }
        else if (v.balance < 200000) { status = 'REJECTED'; note = 'Adversário sem $ 200.000: ele volta 10 espaços'; }
        else { await c.query('UPDATE players SET balance=balance-200000 WHERE id=?', [v.id]); await c.query('UPDATE players SET balance=balance+200000 WHERE id=?', [p.id]); }
      } else if (t.type === 'ADJUST') {
        await c.query('UPDATE players SET balance=balance+? WHERE id=?', [t.amount, p.id]);
      } else {
        const [[{ n }]] = await c.query('SELECT COUNT(*) n FROM players WHERE room_id=? AND bankrupt=0 AND id<>?', [roomId, p.id]);
        const r = evaluate(t.type, p, n, t.qty || 0);
        if (r.err) { status = 'REJECTED'; note = r.err; }
        else { await c.query(`UPDATE players SET balance=balance+?${r.fx ? ',' + r.fx : ''} WHERE id=?`, [r.amount, p.id]); await c.query('UPDATE transactions SET amount=? WHERE id=?', [r.amount, id]); }
      }
    }
    await c.query('UPDATE transactions SET status=?,note=?,decided_at=NOW() WHERE id=?', [status, note, id]);
    await c.commit();
    return status === 'REJECTED' && note ? note : null;
  } catch (e) { await c.rollback(); throw e; } finally { c.release(); }
};
// Ajuste manual do banco (extrato registra como ADJUST)
exports.bankAdjust = async (room, pid, amount, note) => {
  if (!(await q('SELECT id FROM players WHERE id=? AND room_id=?', [pid, room.id])).length) throw 'Jogador inválido nesta sala';
  const [r] = await db.query("INSERT INTO transactions(room_id,player_id,type,amount,note) VALUES(?,?,'ADJUST',?,?)", [room.id, pid, amount, note]);
  return exports.decide(room.id, r.insertId, true);
};
