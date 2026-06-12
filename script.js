// SIIASP - Script principal
// Este arquivo centraliza a lógica inicial do projeto e prepara futuras etapas,
// como triagem, dashboard e integração com IA.

const STORAGE_KEY = 'siiasp.triagem.registros';

function generateProtocol(record) {
  return [
    'SIIASP - Protocolo de Atendimento',
    '===============================',
    `Nome: ${record.nome}`,
    `Idade: ${record.idade} anos`,
    `Sexo: ${record.sexo}`,
    `Cidade: ${record.cidade}`,
    `Escolaridade: ${record.escolaridade}`,
    `Motivo da busca: ${record.motivo}`,
    `Escala de humor: ${record.humor}/10`,
    `Escala de ansiedade: ${record.ansiedade}/10`,
    `Escala de sofrimento emocional: ${record.sofrimento}/10`,
    `Data do registro: ${new Date(record.createdAt).toLocaleString('pt-BR')}`,
    '',
    'Observação: este protocolo é gerado apenas como apoio ao profissional e não substitui a avaliação clínica.'
  ].join('\n');
}

function saveRecord(record) {
  const existing = readRecords();
  existing.unshift(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
}

function showFeedback(message, type) {
  const feedback = document.getElementById('triagem-feedback');

  if (!feedback) return;

  feedback.textContent = message;
  feedback.className = `feedback ${type}`;
}

function renderProtocol(record) {
  const output = document.getElementById('protocol-output');

  if (!output) return;

  output.textContent = generateProtocol(record);
}

function readRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (error) {
    console.error('Falha ao ler registros do LocalStorage:', error);
    return [];
  }
}

function updateStorageStatus() {
  const status = document.getElementById('storage-status');
  const summary = document.getElementById('storage-summary');

  if (!status || !summary) return;

  try {
    const records = readRecords();
    const storageAvailable = typeof localStorage !== 'undefined';

    if (!storageAvailable) {
      status.textContent = 'Persistência indisponível neste ambiente.';
      summary.textContent = 'Não foi possível acessar o LocalStorage.';
      return;
    }

    const total = records.length;
    status.textContent = 'Persistência local disponível.';
    summary.textContent = total
      ? `${total} registro${total > 1 ? 's' : ''} salvo${total > 1 ? 's' : ''} no LocalStorage.`
      : 'Nenhum registro salvo ainda.';
  } catch (error) {
    status.textContent = 'Erro ao verificar o armazenamento local.';
    summary.textContent = 'Verifique as permissões do navegador.';
  }
}

function calculateAverage(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function calculateSummary(records) {
  const humor = records.map((record) => Number(record.humor) || 0);
  const ansiedade = records.map((record) => Number(record.ansiedade) || 0);
  const sofrimento = records.map((record) => Number(record.sofrimento) || 0);

  return {
    total: records.length,
    humor: calculateAverage(humor),
    ansiedade: calculateAverage(ansiedade),
    sofrimento: calculateAverage(sofrimento)
  };
}

function generateAiSuggestion(records) {
  const summary = calculateSummary(records);

  if (!records.length) {
    return 'Ainda não há registros suficientes para gerar uma sugestão de IA. Salve uma triagem para ativar esse painel.';
  }

  const cargaEmocional = summary.humor + summary.ansiedade + summary.sofrimento;
  let tone = 'equilíbrio';

  if (cargaEmocional >= 24) {
    tone = 'alerta clínico';
  } else if (cargaEmocional >= 18) {
    tone = 'monitoramento';
  }

  return `Sugestão de IA: o perfil atual aponta para ${tone} com média de humor ${summary.humor.toFixed(1)}, ansiedade ${summary.ansiedade.toFixed(1)} e sofrimento emocional ${summary.sofrimento.toFixed(1)}. Esta camada pode apoiar a priorização de acompanhamento e a revisão ética futura.`;
}

function renderDashboard() {
  const records = readRecords();
  const summary = calculateSummary(records);
  const total = summary.total;
  const mediaHumor = summary.humor;
  const mediaAnsiedade = summary.ansiedade;
  const mediaSofrimento = summary.sofrimento;

  const totalElement = document.getElementById('total-pacientes');
  const humorElement = document.getElementById('media-humor');
  const ansiedadeElement = document.getElementById('media-ansiedade');
  const sofrimentoElement = document.getElementById('media-sofrimento');

  if (totalElement) totalElement.textContent = String(total);
  if (humorElement) humorElement.textContent = mediaHumor.toFixed(1);
  if (ansiedadeElement) ansiedadeElement.textContent = mediaAnsiedade.toFixed(1);
  if (sofrimentoElement) sofrimentoElement.textContent = mediaSofrimento.toFixed(1);

  const chartHumor = document.getElementById('chart-humor');
  const chartAnsiedade = document.getElementById('chart-ansiedade');
  const chartSofrimento = document.getElementById('chart-sofrimento');
  const aiPreview = document.getElementById('ai-preview');

  const toPercent = (value) => `${Math.min((value / 10) * 100, 100)}%`;

  if (chartHumor) chartHumor.style.setProperty('--bar-width', toPercent(mediaHumor));
  if (chartAnsiedade) chartAnsiedade.style.setProperty('--bar-width', toPercent(mediaAnsiedade));
  if (chartSofrimento) chartSofrimento.style.setProperty('--bar-width', toPercent(mediaSofrimento));
  if (aiPreview) aiPreview.textContent = generateAiSuggestion(records);
}

function handleTriagemSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const formData = new FormData(form);
  const values = Object.fromEntries(formData.entries());

  values.idade = Number(values.idade);
  values.humor = Number(values.humor);
  values.ansiedade = Number(values.ansiedade);
  values.sofrimento = Number(values.sofrimento);

  if (!values.nome || !values.sexo || !values.cidade || !values.escolaridade || !values.motivo) {
    showFeedback('Preencha todos os campos obrigatórios.', 'error');
    return;
  }

  if ([values.humor, values.ansiedade, values.sofrimento].some((value) => value < 1 || value > 10)) {
    showFeedback('As escalas devem estar entre 1 e 10.', 'error');
    return;
  }

  const record = {
    ...values,
    createdAt: new Date().toISOString()
  };

  saveRecord(record);
  renderProtocol(record);
  updateStorageStatus();
  renderDashboard();
  showFeedback('Triagem salva com sucesso no LocalStorage. Protocolo gerado.', 'success');
  form.reset();
}

function initSiiasp() {
  const yearElement = document.getElementById('year');

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  const triagemForm = document.getElementById('triagem-form');
  const clearButton = document.getElementById('clear-storage');

  if (triagemForm) {
    triagemForm.addEventListener('submit', handleTriagemSubmit);
  }

  if (clearButton) {
    clearButton.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      updateStorageStatus();
      renderDashboard();
      showFeedback('Registros limpos com sucesso.', 'success');
      const protocolOutput = document.getElementById('protocol-output');
      if (protocolOutput) {
        protocolOutput.textContent = 'Nenhum protocolo disponível após a limpeza dos registros.';
      }
    });
  }

  updateStorageStatus();
  renderDashboard();

  document.querySelectorAll('.btn').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.textContent.toLowerCase().includes('entrar')) {
        console.info('Ação de login visual iniciada no SIIASP.');
      }
    });
  });

  console.info('SIIASP inicializado com sucesso.');
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', initSiiasp);
}

if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
  module.exports = {
    generateProtocol,
    saveRecord,
    STORAGE_KEY,
    calculateSummary,
    generateAiSuggestion
  };
}
