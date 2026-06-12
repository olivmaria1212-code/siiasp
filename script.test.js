const assert = require('assert');
const siiasp = require('./script.js');

const protocol = siiasp.generateProtocol({
  nome: 'Ana',
  idade: 29,
  cidade: 'São Paulo',
  motivo: 'Ansiedade e sono',
  humor: 6,
  ansiedade: 8,
  sofrimento: 7
});

assert.match(protocol, /SIIASP/i);
assert.match(protocol, /Ana/i);
assert.match(protocol, /Protocolo/i);
assert.ok(protocol.includes('Ansiedade e sono'));

const summary = siiasp.calculateSummary([{ humor: 5, ansiedade: 7, sofrimento: 6 }, { humor: 7, ansiedade: 5, sofrimento: 8 }]);
assert.strictEqual(summary.humor, 6);
assert.strictEqual(summary.ansiedade, 6);
assert.strictEqual(summary.sofrimento, 7);

console.log('Teste de triagem OK');
