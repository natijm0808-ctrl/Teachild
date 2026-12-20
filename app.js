// ===== Service Worker (PWA) =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js')
      .then((reg) => console.log('SW registrado:', reg.scope))
      .catch((err) => console.warn('SW falhou:', err));
  });
}
// ===== Chaves do localStorage =====
const KEY_IDADE = 'teachild_idade';
const KEY_COUNT = 'teachild_count';
const KEY_COINS = 'teachild_coins';
const KEY_THEME = 'teachild_theme';
const KEY_LAST_RESET = 'teachild_last_reset';
const KEY_NOTIF_PERM = 'teachild_notif_perm';

// ===== Regras de recompensa =====
const CHAMADOS_POR_MOEDA = 5;
const BONUS_DIA_BOM = 5;
const META_DIA_BOM = 3;

const $ = (id) => document.getElementById(id);

// ===== Tema =====
function aplicarTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);
  $('btnTema').textContent = tema === 'dark' ? '☀️' : '🌙';
}

function toggleTema() {
  const atual = document.documentElement.getAttribute('data-theme') || 'light';
  const novo = atual === 'dark' ? 'light' : 'dark';
  localStorage.setItem(KEY_THEME, novo);
  aplicarTema(novo);
}

function carregarTema() {
  const salvo = localStorage.getItem(KEY_THEME);
  if (salvo) {
    aplicarTema(salvo);
  } else {
    const prefereDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    aplicarTema(prefereDark ? 'dark' : 'light');
  }
}

// ===== Toast =====
let toastTimer = null;
function mostrarToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

// ===== Moedas =====
function getMoedas() {
  return parseInt(localStorage.getItem(KEY_COINS) || '0');
}

function setMoedas(n) {
  localStorage.setItem(KEY_COINS, n);
  atualizarMoedas();
  const box = $('coinsBox');
  box.classList.remove('coin-pop');
  void box.offsetWidth;
  box.classList.add('coin-pop');
}

function adicionarMoedas(qtd, motivo) {
  setMoedas(getMoedas() + qtd);
  if (motivo) {
    notificar('🪙 Recompensa Teachild', `+${qtd} moeda${qtd > 1 ? 's' : ''} — ${motivo}`);
    rubyFeedback('moeda');
  }
}

function atualizarMoedas() {
  $('coinsCount').textContent = getMoedas();
}

// ===== Notificações =====
function notificacoesSuportadas() {
  return 'Notification' in window;
}

function statusNotif() {
  if (!notificacoesSuportadas()) return 'unsupported';
  return Notification.permission;
}

function atualizarBotaoNotif() {
  const btn = $('btnNotif');
  const status = statusNotif();
  if (status === 'granted') {
    btn.classList.remove('notif-off');
    btn.title = 'Notificações ativadas';
  } else {
    btn.classList.add('notif-off');
    btn.title = 'Notificações desativadas';
  }
}

function pedirPermissaoNotif() {
  if (!notificacoesSuportadas()) {
    mostrarToast('Seu dispositivo não suporta notificações');
    return;
  }
  if (Notification.permission === 'granted') {
    mostrarToast('🔔 Notificações já estão ativadas');
    return;
  }
  if (Notification.permission === 'denied') {
    mostrarToast('Bloqueado. Ative nas configurações do navegador');
    return;
  }
  Notification.requestPermission().then((perm) => {
    if (perm === 'granted') {
      mostrarToast('🔔 Notificações ativadas!');
    } else {
      mostrarToast('Tudo bem, sem notificações');
    }
    atualizarBotaoNotif();
  });
}

function mostrarModalNotif() {
  $('modalNotif').classList.remove('hidden');
}

function fecharModalNotif() {
  $('modalNotif').classList.add('hidden');
}

function aceitarNotif() {
  localStorage.setItem(KEY_NOTIF_PERM, 'granted');
  pedirPermissaoNotif();
  fecharModalNotif();
}

function recusarNotif() {
  localStorage.setItem(KEY_NOTIF_PERM, 'later');
  fecharModalNotif();
}

function perguntarNotifSeNecessario() {
  const jaPerguntou = localStorage.getItem(KEY_NOTIF_PERM);
  const status = statusNotif();
  if (jaPerguntou) return;
  if (status === 'granted' || status === 'denied' || status === 'unsupported') return;
  mostrarModalNotif();
}

function notificar(titulo, corpo) {
  if (!notificacoesSuportadas()) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(titulo, { body: corpo, tag: 'teachild-reward' });
  } catch (e) {
    console.warn('Notificação falhou:', e);
  }
}

// ===== Inicialização =====
function init() {
  carregarTema();

  const idade = localStorage.getItem(KEY_IDADE);
  if (idade === null) {
    $('telaIdade').classList.remove('hidden');
    $('telaContador').classList.add('hidden');
  } else {
    mostrarContador(idade);
    perguntarNotifSeNecessario();
  }
  atualizarContador();
  atualizarMoedas();
  atualizarBotaoNotif();
  verificarNovoDia();

  rubyInit();
}

// ===== Bônus de novo dia =====
function verificarNovoDia() {
  const hoje = new Date().toDateString();
  const ultimo = localStorage.getItem(KEY_LAST_RESET);

  if (ultimo && ultimo !== hoje) {
    localStorage.setItem(KEY_COUNT, 0);
    localStorage.setItem(KEY_LAST_RESET, hoje);
    adicionarMoedas(1, 'Novo dia começou');
    mostrarToast('🪙 +1 moeda pelo novo dia!');
    rubyFeedback('novoDia');
  } else if (!ultimo) {
    localStorage.setItem(KEY_LAST_RESET, hoje);
  }
}

// ===== Salvar idade =====
function salvarIdade() {
  const valor = $('inputIdade').value.trim();
  const idade = parseInt(valor);
  if (isNaN(idade) || idade < 0 || idade > 18) {
    mostrarToast('Digite uma idade válida (0 a 18).');
    return;
  }
  localStorage.setItem(KEY_IDADE, idade);
  mostrarContador(idade);
  rubyTutorial();
}

function mostrarContador(idade) {
  $('telaIdade').classList.add('hidden');
  $('telaContador').classList.remove('hidden');
  $('infoIdade').textContent = 'Criança de ' + idade + ' anos';
}

// ===== Contador =====
function atualizarContador() {
  const count = parseInt(localStorage.getItem(KEY_COUNT) || '0');
  $('contador').textContent = count;
}

function incrementar() {
  const count = parseInt(localStorage.getItem(KEY_COUNT) || '0') + 1;
  localStorage.setItem(KEY_COUNT, count);
  atualizarContador();

  if (count % CHAMADOS_POR_MOEDA === 0) {
    adicionarMoedas(1, `${count} chamados alcançados`);
    mostrarToast(`🪙 +1 moeda (${count} chamados)!`);
  }

  if (navigator.vibrate) navigator.vibrate(30);
  const el = $('contador');
  el.classList.remove('pulse');
  void el.offsetWidth;
  el.classList.add('pulse');
}

async function resetar() {
  const count = parseInt(localStorage.getItem(KEY_COUNT) || '0');
  if (count === 0) {
    mostrarToast('Já tá zerado 😉');
    rubyFeedback('zerou');
    return;
  }

  const confirmou = await modalConfirm('Zerar contador', 'Tem certeza que quer zerar o contador?');
  if (!confirmou) return;

  if (count <= META_DIA_BOM) {
    adicionarMoedas(BONUS_DIA_BOM, 'Dia bom! Poucos chamados');
    mostrarToast(`🌟 Dia bom! +${BONUS_DIA_BOM} moedas`);
    rubyFeedback('diaBom');
  }

  localStorage.setItem(KEY_COUNT, 0);
  atualizarContador();
}

// ===== Editar idade =====
async function editarIdade() {
  const atual = localStorage.getItem(KEY_IDADE) || '';
  const nova = await modalPrompt('Editar idade', 'Qual a nova idade?', atual);
  if (nova === null) return;

  const idade = parseInt(nova);
  if (isNaN(idade) || idade < 0 || idade > 18) {
    mostrarToast('Idade inválida.');
    return;
  }
  localStorage.setItem(KEY_IDADE, idade);
  $('infoIdade').textContent = 'Criança de ' + idade + ' anos';
}

// ===== Eventos =====
$('btnComecar').addEventListener('click', salvarIdade);
$('inputIdade').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') salvarIdade();
});
$('btnChamar').addEventListener('click', incrementar);
$('btnResetar').addEventListener('click', resetar);
$('btnEditar').addEventListener('click', editarIdade);
$('btnTema').addEventListener('click', toggleTema);
$('btnNotif').addEventListener('click', pedirPermissaoNotif);
$('btnNotifSim').addEventListener('click', aceitarNotif);
$('btnNotifNao').addEventListener('click', recusarNotif);

init();
