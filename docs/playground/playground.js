function sessionChart(type) {
  return `<ul chart="${type}" aria-label="Sessões de foco por dia" style="--max: 10">
  <li style="--value: 4">Seg <strong>4</strong></li>
  <li style="--value: 7; --chart-color: #bca4ff">Ter <strong>7</strong></li>
  <li style="--value: 5">Qua <strong>5</strong></li>
  <li style="--value: 9; --chart-color: #76d9a6">Qui <strong>9</strong></li>
  <li style="--value: 6">Sex <strong>6</strong></li>
</ul>`;
}

const tideChart = `<nb-chart chart="area" min="0" max="2" unit="m" lang="pt-BR"
          style="--font-family: Arial, sans-serif">
  <h3>Maré e tempo ao longo do dia</h3>
  <mark from="14" to="17">Melhor horário</mark>
  <span x="16.4">agora</span>

  <data x="6" value="1.46" label="6h">
    <svg width="21" height="21" aria-label="Chuva"><use href="#chuva"/></svg>27°
  </data>
  <data x="8.13" value="1.77" label="8h" note="Alta 8h08" below>
    <svg width="21" height="21" aria-label="Chuva"><use href="#chuva"/></svg>29°
  </data>
  <data x="10" value="1.52" label="10h">
    <svg width="21" height="21" aria-label="Sol"><use href="#sol"/></svg>31°
  </data>
  <data x="12" value="0.96" label="12h">
    <svg width="21" height="21" aria-label="Sol"><use href="#sol"/></svg>31°
  </data>
  <data x="14.03" value="0.68" label="14h" note="Baixa 14h02">
    <svg width="21" height="21" aria-label="Sol"><use href="#sol"/></svg>31°
  </data>
  <data x="16" value="1.01" label="16h">
    <svg width="21" height="21" aria-label="Sol"><use href="#sol"/></svg>29°
  </data>
  <data x="18" value="1.51" label="18h">
    <svg width="21" height="21" aria-label="Sol"><use href="#sol"/></svg>28°
  </data>
</nb-chart>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="sol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
  </symbol>
  <symbol id="chuva" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
    <path d="M5 15a6 6 0 1 1 10-7 5 5 0 0 1 5 8M8 14v2m4-1v2m4-3v2M8 20v.5m4 .5v1m4-2v.5"/>
  </symbol>
</svg>`;

const examples = {
  buttons: {
    title: 'Botões',
    hint: 'Troque o texto de “Adicionar” e observe a largura. Use Tab para conferir o foco.',
    html: `<div class="flex align-center" gap="md" style="flex-wrap:wrap">
  <button>Adicionar</button>
  <button size="small">Pequeno</button>
  <button icon-only aria-label="Mais opções">•••</button>
  <button class="clear-button">Cancelar</button>
</div>

<br>
<button full-width>Continuar →</button>`
  },
  form: {
    title: 'Formulário',
    hint: 'Passe o mouse e pressione Tab. O grupo tem uma única sombra. Experimente shadow="none" na div.',
    html: `<label no-border for="name">Nome de usuário</label>
<div role="group" aria-label="Nome de usuário">
  <input type="text" id="name" placeholder="Seu nome">
  <button type="button">Salvar</button>
</div>

<br>
<label no-border>
  <input type="checkbox" checked> Receber novidades
</label>`
  },
  controls: {
    title: 'Controles',
    hint: 'Arraste o volume, alterne o interruptor e edite o valor de progress no código.',
    html: `<label no-border>
  <input type="checkbox" role="switch" checked> Som ativado
</label>
<p>
  <label no-border for="volume">Volume</label>
  <input id="volume" type="range" value="60">
</p>
<progress aria-label="Progresso" value="75" max="100"></progress>`
  },
  status: {
    title: 'Avisos',
    hint: 'Passe o mouse ou use Tab para ver a dica. Clique no botão para abrir o aviso e pressione Esc para fechar.',
    html: `<div class="flex" gap="sm" style="flex-wrap:wrap">
  <span class="badge">Em análise</span>
  <span class="badge badge-success">Concluído</span>
  <span class="badge badge-error">Pendente</span>
</div>

<p style="text-align:center; margin:3rem 0 0">
  <button data-tooltip="Exibe uma confirmação" popovertarget="notice">Mostrar aviso</button>
</p>
<div id="notice" popover data-toast="success" role="status">Alterações salvas!</div>`
  },
  layout: {
    title: 'Cards e grid',
    hint: 'Mude gap de md para lg ou sm. O grid adapta as colunas à largura disponível.',
    html: `<div grid gap="md">
  <article card="accent">
    <strong>Em destaque</strong>
    <p>O fundo usa a cor primária do tema.</p>
  </article>
  <article card="muted">
    <strong>Secundário</strong>
    <p>Experimente card="flat" para remover a sombra.</p>
  </article>
</div>`
  },
  charts: {
    title: 'Gráficos',
    hint: 'Sessões de foco por dia. Altere --value e o número em strong juntos. O limite da escala é --max.',
    html: sessionChart('columns')
  },
  bars: {
    title: 'Gráficos',
    hint: 'As barras usam a mesma escala das colunas. Experimente mudar --max de 10 para 20.',
    html: sessionChart('bars')
  },
  donut: {
    title: 'Gráficos',
    hint: 'A rosca representa uma parte do total. Altere --value e o texto central para testar outra porcentagem.',
    html: `<figure class="text-center">
  <div chart="donut" style="--value: 75; --chart-color: #76d9a6">
    <strong>75%</strong>
  </div>
  <figcaption class="margin-top">Meta semanal</figcaption>
</figure>`
  },
  area: {
    title: 'Gráficos',
    hint: 'Dados ilustrativos. Toque em um horário ou use Tab para ver a altura. Edite value para mudar a curva e from e to para ajustar a faixa.',
    html: tideChart
  },
  utilities: {
    title: 'Modificadores',
    hint: 'Combine border, radius e shadow. Para testar o raio do tema, remova o atributo radius de um botão.',
    html: `<div class="flex align-center" gap="md" style="flex-wrap:wrap">
  <button border="dashed" radius="full" shadow="sm">Adicionar</button>
  <button border="dotted" radius="none" shadow="lg">Editar</button>
  <button border="none" shadow="none">Cancelar</button>
</div>`
  },
  scoped: {
    title: 'CSS isolado',
    hint: 'Só o segundo botão está dentro de [nbtl]. Mude a borda e compare o resultado com o botão nativo.',
    html: `<div style="display:flex; flex-wrap:wrap; justify-content:center; gap:1rem">
  <section style="padding:1rem">
    <p>HTML nativo</p>
    <button>Adicionar</button>
  </section>

  <section nbtl style="padding:1rem">
    <p>Com nbtl</p>
    <button>Adicionar</button>
  </section>
</div>`
  }
};

const $ = selector => document.querySelector(selector);
const editor = $('#editor');
const preview = $('#preview');
const adjustments = { radius: '--nb-radius', border: '--nb-border-width' };
const drafts = new Map();
const hostedBase = 'https://ddiidev.github.io/simple-neubrutalism/';
let current;
let dark = false;
let copyTimeout;

function stylesheet() {
  return current === 'scoped' ? 'neubrutalism.scoped.css' : 'neubrutalism.css';
}

function customStyles() {
  const selector = current === 'scoped' ? '[nbtl]' : ':root';
  const rules = Object.entries(adjustments).map(([id, property]) => {
    const value = $('#' + id).value + 'px';
    $('#' + id + '-value').value = value;
    return '  ' + property + ': ' + value + ';';
  });
  return `${selector} {
${rules.join('\n')}
}
body { margin: 0; display: grid; align-items: center; min-height: 100vh; }
main { margin: 0 auto; width: min(88%, 680px); padding: 20px 0; overflow-wrap: anywhere; }`;
}

// A local file needs its own origin to read adjacent CSS. Scripts remain blocked.
if (location.protocol === 'file:') preview.sandbox.add('allow-same-origin');

function render() {
  const url = new URL('../' + stylesheet(), location.href);
  let html = editor.value;
  if (current === 'area') {
    const template = document.createElement('template');
    template.innerHTML = html;
    const Chart = customElements.get('nb-chart');
    template.content.querySelectorAll('nb-chart').forEach(chart => Chart?.render(chart));
    html = template.innerHTML;
  }
  preview.dataset.example = current;
  preview.srcdoc = `<!doctype html>
<html lang="pt-BR" class="${dark ? 'dark-mode' : ''}">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' ${url.protocol === 'file:' ? 'file:' : url.origin} https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data:; base-uri 'none'; form-action 'none'">
  <link rel="stylesheet" href="${url.href}">
  <style>
    ${customStyles()}
    ${current === 'scoped' ? 'body { background: white; color: black; }' : ''}
  </style>
</head>
<body><main>${html}</main></body>
</html>`;
}

function chooseExample() {
  const slug = location.hash.slice(1);
  current = Object.hasOwn(examples, slug) ? slug : 'buttons';
  const example = examples[current];
  editor.value = drafts.get(current) ?? example.html;
  $('#example-title').textContent = example.title;
  $('#hint').textContent = example.hint;
  $('#editor-help').textContent = current === 'area'
    ? 'A cópia inclui o CSS e o módulo chart.js, que desenha a curva. A prévia não executa scripts do editor.'
    : 'A cópia inclui o link do CSS e os ajustes. A prévia não executa scripts.';
  document.title = example.title + ' · Playground · Simple Neubrutalism';
  const types = $('#chart-types');
  const selected = types.querySelector('a[href="#' + current + '"]');
  types.hidden = !selected;
  types.querySelectorAll('a').forEach(link => {
    if (link === selected) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-example]').forEach(link => {
    if (link.dataset.example === (selected ? 'charts' : current)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  render();
}

editor.addEventListener('input', () => {
  drafts.set(current, editor.value);
  render();
});

for (const id of Object.keys(adjustments)) {
  $('#' + id).addEventListener('input', render);
}

$('#reset').onclick = () => {
  drafts.delete(current);
  for (const id of Object.keys(adjustments)) {
    const control = $('#' + id);
    control.value = control.defaultValue;
  }
  chooseExample();
};

$('#theme').onclick = () => {
  dark = document.documentElement.classList.toggle('dark-mode');
  $('#theme').setAttribute('aria-pressed', dark);
  render();
};

async function copy(text, message) {
  const note = $('#copy-note');
  try {
    await navigator.clipboard.writeText(text);
    note.dataset.toast = 'success';
    note.textContent = message;
  } catch {
    note.dataset.toast = 'error';
    note.textContent = 'A cópia foi bloqueada pelo navegador.';
    window.prompt('Copie o conteúdo abaixo', text);
  }
  clearTimeout(copyTimeout);
  copyTimeout = setTimeout(() => {
    note.textContent = '';
    delete note.dataset.toast;
  }, 3000);
}

$('#copy').onclick = () => {
  const html = `<!doctype html>
<html lang="pt-BR"${dark ? ' class="dark-mode"' : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${examples[current].title}</title>
  <link rel="stylesheet" href="${hostedBase + stylesheet()}">${current === 'area' ? `\n  <script defer src="${hostedBase}tags/chart.js"></script>` : ''}
  <style>
${customStyles()}
  </style>
</head>
<body>
<main>
${editor.value}
</main>
</body>
</html>`;
  copy(html, 'HTML copiado com os estilos.');
};

$('#share').onclick = () => {
  const url = new URL('playground/', hostedBase);
  url.hash = current;
  copy(url.href, 'Link do exemplo original copiado.');
};

window.addEventListener('hashchange', chooseExample);
chooseExample();
