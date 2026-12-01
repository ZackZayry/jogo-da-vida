const db = require('../config/db');
const code = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
exports.create = async (name, bankId) => {
  for (;;) { const c = code(); try { await db.query('INSERT INTO rooms(code,name,bank_user_id) VALUES(?,?,?)', [c, name, bankId]); return c; } catch (e) { if (e.code !== 'ER_DUP_ENTRY') throw e; } }
};
exports.byCode = async c => (await db.query('SELECT * FROM rooms WHERE code=?', [String(c).toUpperCase()]))[0][0];
exports.forUser = async uid => (await db.query('SELECT DISTINCT r.* FROM rooms r LEFT JOIN players p ON p.room_id=r.id WHERE r.bank_user_id=? OR p.user_id=? ORDER BY r.id DESC', [uid, uid]))[0];
exports.finish = rid => db.query("UPDATE rooms SET status='FINISHED' WHERE id=?", [rid]);
