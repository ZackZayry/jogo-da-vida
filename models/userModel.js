const db = require('../config/db');
exports.byId = async id => (await db.query('SELECT * FROM users WHERE id=?', [id]))[0][0];
exports.upsertGoogle = async (gid, name, email, avatar) => {
  await db.query('INSERT INTO users(google_id,name,email,avatar) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name),email=VALUES(email),avatar=VALUES(avatar)', [gid, name, email, avatar]);
  return (await db.query('SELECT * FROM users WHERE google_id=?', [gid]))[0][0];
};
