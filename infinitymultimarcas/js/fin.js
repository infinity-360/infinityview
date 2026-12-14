// Cálculos de financiamento — usado no site e no teste (node test/fin.test.js)
(function (root) {
  // Tabela Price: parcela fixa. taxa em % ao mês.
  function parcela(valor, taxa, meses) {
    const i = taxa / 100;
    if (valor <= 0 || meses <= 0) return 0;
    if (i === 0) return valor / meses;
    return valor * i / (1 - Math.pow(1 + i, -meses));
  }

  // Financiamento próprio por notas promissórias: entrada + N notas mensais iguais
  function promissorias(valor, entrada, taxa, notas, inicio) {
    const saldo = Math.max(valor - entrada, 0);
    const p = parcela(saldo, taxa, notas);
    const base = inicio ? new Date(inicio) : new Date();
    const lista = [];
    for (let k = 1; k <= notas; k++) {
      const venc = new Date(base.getFullYear(), base.getMonth() + k, Math.min(base.getDate(), 28));
      lista.push({ numero: k, vencimento: venc, valor: p });
    }
    return { saldo, parcela: p, total: entrada + p * notas, notas: lista };
  }

  const api = { parcela, promissorias };
  if (typeof module !== 'undefined') module.exports = api; else root.Fin = api;
})(this);
