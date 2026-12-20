// ===== Ruby, o mascote =====

const RUBY_KEY = 'teachild_ruby_seen';

// Diálogos
const RUBY_DIALOGOS = {
  primeiroAcesso: 'Olá mamãe! Eu sou o Ruby! O mascote contratado pela Teachild. Para começar, primeiro tu tem que colocar a idade do seu filho.',
  tutorial: 'Muito bem! Agora é só você dar seu primeiro passo: o contador vai contar quantas vezes você chamou seu filho, e vai guardar eles. Pra cada chamada, mais moedas tu ganha!',
  jaVisto: 'Bem-vinda de volta, mamãe! Tô aqui de olho. 👀',
  moeda: '🪙 Mais uma moeda! Você tá cuidando bem.',
  diaBom: '🌟 Dia bom! Poucos chamados. Orgulho de você!',
  novoDia: '☀️ Novo dia, novas chances!',
  zerou: 'Já tá zerado! 😉'
};

const $ruby = {
  container: null,
  bubble: null,
  el: null
};

// ===== Criar o Ruby na tela =====
function rubyCriar() {
  // Evita duplicar
  if (document.getElementById('rubyContainer')) return;

  const container = document.createElement('div');
  container.id = 'rubyContainer';
  container.className = 'ruby-container';
  container.innerHTML = `
    <div class="ruby-bubble hidden" id="rubyBubble"></div>
    <div class="ruby" id="rubyEl" title="Ruby, seu mascote">
      <div class="ruby-ear left"></div>
      <div class="ruby-ear right"></div>
      <div class="ruby-body"></div>
      <div class="ruby-paw left"></div>
      <div class="ruby-paw right"></div>
      <div class="ruby-head"></div>
      <div class="ruby-cheek left"></div>
      <div class="ruby-cheek right"></div>
      <div class="ruby-eye left"></div>
      <div class="ruby-eye right"></div>
      <div class="ruby-snout"></div>
      <div class="ruby-nose"></div>
      <div class="ruby-mouth"></div>
    </div>
  `;
  document.body.appendChild(container);

  $ruby.container = container;
  $ruby.bubble = document.getElementById('rubyBubble');
  $ruby.el = document.getElementById('rubyEl');

  // Clicar no Ruby reabre o balão
  $ruby.el.addEventListener('click', () => {
    rubyFalar(RUBY_DIALOGOS.jaVisto);
  });
}

// ===== Fazer o Ruby falar =====
let rubyTimer = null;
function rubyFalar(texto, duracao = 5000) {
  if (!$ruby.bubble) return;

  $ruby.bubble.textContent = texto;
  $ruby.bubble.classList.remove('hidden');
  $ruby.bubble.style.animation = 'none';
  void $ruby.bubble.offsetWidth;
  $ruby.bubble.style.animation = '';

  clearTimeout(rubyTimer);
  rubyTimer = setTimeout(() => {
    $ruby.bubble.classList.add('hidden');
  }, duracao);
}

// ===== Fluxo de primeiro acesso =====
function rubyIniciarFluxo() {
  const jaVisto = localStorage.getItem(RUBY_KEY);

  if (!jaVisto) {
    // Primeiro acesso: fala o diálogo inicial
    setTimeout(() => {
      rubyFalar(RUBY_DIALOGOS.primeiroAcesso, 8000);
    }, 500);
  } else {
    // Já viu: fala boas-vindas curta
    setTimeout(() => {
      rubyFalar(RUBY_DIALOGOS.jaVisto, 4000);
    }, 500);
  }
}

// ===== Tutorial após salvar idade =====
function rubyTutorial() {
  localStorage.setItem(RUBY_KEY, 'visto');
  setTimeout(() => {
    rubyFalar(RUBY_DIALOGOS.tutorial, 9000);
  }, 600);
}

// ===== Falas de feedback =====
function rubyFeedback(tipo) {
  const mapa = {
    moeda: RUBY_DIALOGOS.moeda,
    diaBom: RUBY_DIALOGOS.diaBom,
    novoDia: RUBY_DIALOGOS.novoDia,
    zerou: RUBY_DIALOGOS.zerou
  };
  if (mapa[tipo]) rubyFalar(mapa[tipo], 4000);
}

// ===== Inicializar =====
function rubyInit() {
  rubyCriar();
  rubyIniciarFluxo();
}
// ===== Modais customizados (não travam a thread) =====

function modalConfirm(titulo, mensagem) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-icon">🤔</div>
        <h2>${titulo}</h2>
        <p>${mensagem}</p>
        <div class="modal-buttons">
          <button class="btn-modal-nao" id="mcNao">Não</button>
          <button class="btn-modal-sim" id="mcSim">Sim</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const fechar = (valor) => {
      overlay.remove();
      resolve(valor);
    };

    overlay.querySelector('#mcSim').addEventListener('click', () => fechar(true));
    overlay.querySelector('#mcNao').addEventListener('click', () => fechar(false));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) fechar(false);
    });
  });
}

function modalPrompt(titulo, mensagem, valorInicial = '') {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-icon">✏️</div>
        <h2>${titulo}</h2>
        <p>${mensagem}</p>
        <input type="text" class="modal-input" id="mpInput" value="${valorInicial}">
        <div class="modal-buttons">
          <button class="btn-modal-nao" id="mpCancelar">Cancelar</button>
          <button class="btn-modal-sim" id="mpOk">Salvar</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const input = overlay.querySelector('#mpInput');
    input.focus();
    input.select();

    const fechar = (valor) => {
      overlay.remove();
      resolve(valor);
    };

    overlay.querySelector('#mpOk').addEventListener('click', () => fechar(input.value));
    overlay.querySelector('#mpCancelar').addEventListener('click', () => fechar(null));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') fechar(input.value);
      if (e.key === 'Escape') fechar(null);
    });
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) fechar(null);
    });
  });
}
