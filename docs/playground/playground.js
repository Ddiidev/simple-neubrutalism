const sessions = [
  ['Seg', 4],
  ['Ter', 7, '#bca4ff'],
  ['Qua', 5],
  ['Qui', 9, '#76d9a6'],
  ['Sex', 6]
];

function sessionChart(type) {
  const points = sessions.map(([day, value, color]) => {
    const highlight = color ? ` color="${color}"` : '';
    return `  <data value="${value}"${highlight}>${day}</data>`;
  });
  return `<nb-chart chart="${type}" max="10" aria-label="Sessões de foco por dia">
${points.join('\n')}
</nb-chart>`;
}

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
    hint: 'Sessões de foco por dia. Troque o tipo acima e os mesmos dados serão preservados.',
    html: sessionChart('columns')
  },
  bars: {
    title: 'Gráficos',
    hint: 'As barras usam a mesma escala e os mesmos dados das colunas.',
    html: sessionChart('bars')
  },
  donut: {
    title: 'Gráficos',
    hint: 'Passe o mouse sobre uma fatia ou a legenda para ver o valor e a porcentagem no centro. Use Tab para navegar pela legenda. Ao sair, o total volta.',
    html: sessionChart('donut')
  },
  area: {
    title: 'Gráficos',
    hint: 'A curva usa os mesmos pontos. Edite value e veja todas as visualizações mudarem.',
    html: sessionChart('area')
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
const previewTemplate = $('#preview').cloneNode(false);
const adjustments = { radius: '--nb-radius', border: '--nb-border-width' };
const drafts = new Map();
const chartTypes = { charts: 'columns', bars: 'bars', donut: 'donut', area: 'area' };
const isChart = slug => Object.hasOwn(chartTypes, slug);
const motion = $('#chart-motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
if (location.protocol === 'file:') previewTemplate.sandbox.add('allow-same-origin');

function render() {
  const url = new URL('../' + stylesheet(), location.href);
  let html = editor.value;
  if (isChart(current)) {
    const template = document.createElement('template');
    template.innerHTML = html;
    const chart = template.content.querySelector('nb-chart');
    const type = chart?.getAttribute('chart');
    motion.disabled = !chart || reducedMotion.matches;
    motion.checked = !motion.disabled && chart.getAttribute('animation') !== 'none';
    $('#motion-control span').textContent = reducedMotion.matches ? 'Movimento reduzido pelo sistema' : 'Animações';
    const slug = Object.keys(chartTypes).find(key => chartTypes[key] === type);
    if (slug && slug !== current) {
      current = slug;
      history.replaceState(null, '', '#' + current);
      $('#hint').textContent = examples[current].hint;
      setChartNavigation();
    }
    const Chart = customElements.get('nb-chart');
    template.content.querySelectorAll('nb-chart').forEach(chart => Chart?.render(chart));
    html = template.innerHTML;
  }
  // Navigating an existing iframe adds a history entry for every edit.
  const preview = previewTemplate.cloneNode(false);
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
  $('#preview').replaceWith(preview);
}

function setChartNavigation() {
  const types = $('#chart-types');
  types.hidden = !isChart(current);
  $('#motion-control').hidden = types.hidden;
  types.querySelectorAll('a').forEach(link => {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

// Edit only the opening tag, preserving the user's formatting and data.
const chartTag = /<nb-chart(?=\s|>)(?:"[^"]*"|'[^']*'|[^'">])*>/i;
function chartMarkupFor(markup, slug) {
  const type = chartTypes[slug];
  return markup.replace(chartTag, tag => {
    const attr = /\schart\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i;
    if (!attr.test(tag)) return tag.replace(/>$/, ` chart="${type}">`);
    return tag.replace(attr, ` chart="${type}"`);
  });
}

motion.addEventListener('change', () => {
  editor.value = editor.value.replace(chartTag, tag => {
    const clean = tag.replace(/\sanimation\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '');
    return motion.checked ? clean : clean.replace(/>$/, ' animation="none">');
  });
  drafts.set('chart', editor.value);
  render();
});

reducedMotion.addEventListener('change', () => {
  if (isChart(current)) render();
});

function chooseExample() {
  const slug = location.hash.slice(1);
  current = Object.hasOwn(examples, slug) ? slug : 'buttons';
  const example = examples[current];
  if (isChart(current)) {
    const source = drafts.get('chart') ?? example.html;
    editor.value = chartMarkupFor(source, current);
    drafts.set('chart', editor.value);
  } else {
    editor.value = drafts.get(current) ?? example.html;
  }
  $('#example-title').textContent = example.title;
  $('#hint').textContent = example.hint;
  $('#editor-help').textContent = isChart(current)
    ? 'A cópia inclui o CSS e o módulo chart.js. A prévia não executa scripts do editor.'
    : 'A cópia inclui o link do CSS e os ajustes. A prévia não executa scripts.';
  document.title = example.title + ' · Playground · Simple Neubrutalism';
  setChartNavigation();
  document.querySelectorAll('[data-example]').forEach(link => {
    if (link.dataset.example === (isChart(current) ? 'charts' : current)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  render();
}

editor.addEventListener('input', () => {
  drafts.set(isChart(current) ? 'chart' : current, editor.value);
  render();
});

for (const id of Object.keys(adjustments)) {
  $('#' + id).addEventListener('input', render);
}

$('#reset').onclick = () => {
  drafts.delete(isChart(current) ? 'chart' : current);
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
  <link rel="stylesheet" href="${hostedBase + stylesheet()}">${isChart(current) ? `\n  <script defer src="${hostedBase}tags/chart.js"></script>` : ''}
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
