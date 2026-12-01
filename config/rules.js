// Regras do manual. Valores e restrições ficam só aqui: o jogador nunca informa valores (exceto apostas).
const R = {
  PAYDAY:   { label: 'Dia do pagamento (salário)', group: 'Pagamentos', amt: p => p.salary, chk: p => !p.salary && 'O banco ainda não definiu seu emprego' },
  INTEREST: { label: 'Pagar juros ($ 1.000 por nota)', group: 'Pagamentos', amt: p => -1000 * p.notes, chk: p => !p.notes && 'Você não tem notas promissórias' },
  LOAN:     { label: 'Pegar nota promissória (+$ 20.000)', group: 'Pagamentos', amt: () => 20000, fx: 'notes=notes+1' },
  REPAY:    { label: 'Pagar nota promissória ($ 25.000)', group: 'Pagamentos', amt: () => -25000, chk: p => !p.notes && 'Você não tem notas', fx: 'notes=notes-1' },
  INS_CAR:  { label: 'Seguro de carro ($ 1.000)', group: 'Apólices', amt: () => -1000, chk: p => p.ins_car && 'Você já tem esta apólice', fx: 'ins_car=1' },
  INS_HOUSE:{ label: 'Seguro de casa ($ 10.000)', group: 'Apólices', amt: () => -10000, chk: p => (!p.has_house && 'Só após adquirir residência (o banco confirma)') || (p.ins_house && 'Você já tem esta apólice'), fx: 'ins_house=1' },
  INS_LIFE: { label: 'Seguro de vida ($ 10.000)', group: 'Apólices', amt: () => -10000, chk: p => p.ins_life && 'Você já tem esta apólice', fx: 'ins_life=1' },
  STOCK:    { label: 'Comprar ação ($ 50.000)', group: 'Ações', amt: () => -50000, chk: p => p.stocks && 'Só é permitida uma ação por jogador', fx: 'stocks=1' },
  BOLSA_LOW:{ label: 'Bolsa em baixa: pagar $ 60.000 (roleta 1-3)', group: 'Ações', amt: () => -60000, chk: p => !p.stocks && 'Você não tem ação' },
  BOLSA_HIGH:{ label: 'Bolsa em alta: receber $ 120.000 (roleta 7-10)', group: 'Ações', amt: () => 120000, chk: p => !p.stocks && 'Você não tem ação' },
  WED_2000: { label: 'Casamento: roleta 1-3 ($ 2.000 de cada)', group: 'Casamento', amt: (p, o) => 2000 * o, chk: p => p.married && 'Você já casou', fx: 'married=1' },
  WED_1000: { label: 'Casamento: roleta 4-6 ($ 1.000 de cada)', group: 'Casamento', amt: (p, o) => 1000 * o, chk: p => p.married && 'Você já casou', fx: 'married=1' },
  WED_0:    { label: 'Casamento: roleta 7-10 (sem presentes)', group: 'Casamento', amt: () => 0, chk: p => p.married && 'Você já casou', fx: 'married=1' },
  CHILD:    { label: 'Nasceu um filho ($ 1.000 de cada)', group: 'Filhos', amt: (p, o) => 1000 * o, fx: 'children=children+1' },
  TWINS:    { label: 'Nasceram gêmeos ($ 2.000 de cada)', group: 'Filhos', amt: (p, o) => 2000 * o, fx: 'children=children+2' },
  LUCKY_DAY:{ label: 'Dia de sorte (+$ 20.000)', group: 'Sorte', amt: () => 20000 },
  BET_WIN:  { label: 'Acertei a roleta (10× a aposta)', group: 'Sorte', needsQty: 'Aposta', amt: (p, o, q) => 10 * q, chk: (p, o, q) => !(q > 0 && q <= 24000) && 'Aposta deve ser de $ 1 a $ 24.000' },
  BET_LOSE: { label: 'Perdi a aposta (paga ao banco)', group: 'Sorte', needsQty: 'Aposta', amt: (p, o, q) => -q, chk: (p, o, q) => !(q > 0 && q <= 24000) && 'Aposta deve ser de $ 1 a $ 24.000' },
  JUDGMENT: { label: 'Dia do Juízo ($ 48.000 por filho, paga notas)', group: 'Final', amt: p => 48000 * p.children - 25000 * p.notes, chk: p => p.judged && 'Você já passou pelo Dia do Juízo', fx: 'judged=1,notes=0' },
  MILLIONAIRE: { label: 'Cheguei ao Milionário (bônus $ 240.000)', group: 'Final', amt: () => 240000, chk: p => p.millionaire && 'Já recebeu o bônus', fx: 'millionaire=1' },
  LUCKY_NUMBER: { label: 'Número da sorte ($ 24.000 de cada)', group: 'Final', amt: (p, o) => 24000 * o }
};
function evaluate(type, p, others, qty) {
  const r = R[type]; if (!r) return { err: 'Ação inválida' };
  if (p.bankrupt) return { err: 'Jogador falido' };
  const err = r.chk && r.chk(p, others, qty);
  if (err) return { err };
  const amount = r.amt(p, others, qty);
  if (p.balance + amount < 0) return { err: 'Saldo insuficiente — peça uma nota promissória' };
  return { amount, fx: r.fx || null };
}
const CARDS = { DIVIDIR_LUCROS: 'Dividindo os lucros', DIVIDIR_DESPESA: 'Dividindo a despesa', ISENCAO: 'Carta de isenção' };
module.exports = { R, evaluate, CARDS };
