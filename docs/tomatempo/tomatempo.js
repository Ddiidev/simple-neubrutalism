const get = id => document.getElementById(id);
const storageKey = 'tomatempo:v1';
const modes = document.querySelectorAll('[data-mode]');
const dots = document.querySelectorAll('.dots i');
const time = get('time');
const start = get('start');
const taskList = get('tasks');
const preferences = get('preferences');
const taskDialog = get('new-task');
const state = {
  minutes: { focus: 25, short: 5, long: 15 },
  mode: 'focus',
  remaining: 25 * 60,
  deadline: null,
  completed: 0,
  history: {},
  dark: false,
  tasks: [
    { text: 'Finalizar o protótipo', done: false },
    { text: 'Revisar a apresentação', done: false },
    { text: 'Planejar o dia', done: true }
  ]
};

try {
  Object.assign(state, JSON.parse(localStorage.getItem(storageKey)));
} catch {
  get('storage-error').hidden = false;
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    get('storage-error').hidden = false;
  }
}

function renderTheme() {
  document.documentElement.classList.toggle('dark-mode', state.dark);
  get('theme').setAttribute('aria-pressed', state.dark);
}

get('theme').onclick = () => {
  state.dark = !state.dark;
  renderTheme();
  save();
};

document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

// O horário final evita que a contagem atrase quando a aba fica em segundo plano.
let interval;

function renderTime() {
  const minutes = Math.floor(state.remaining / 60);
  const seconds = state.remaining % 60;
  time.textContent = [minutes, seconds].map(n => String(n).padStart(2, '0')).join(':');
  const current = document.querySelector('[data-mode][aria-pressed="true"]');
  document.title = time.textContent + ' · ' + current.textContent + ' · Tomatempo';
}

function renderClock() {
  const running = Boolean(state.deadline);
  modes.forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === state.mode));
  start.classList.toggle('running', running);
  start.querySelector('span').textContent = running ? 'Pausar' : 'Iniciar';
  const session = Math.max(1, state.completed + (state.mode === 'focus' ? 1 : 0));
  get('session').textContent = 'Sessão ' + session + ' de ' + dots.length;
  dots.forEach((dot, index) => dot.classList.toggle('filled', index < session));
  renderTime();
  clearInterval(interval);
  if (running) interval = setInterval(tick, 250);
}

function setMode(mode) {
  if (mode === 'focus' && state.completed === dots.length) state.completed = 0;
  state.mode = mode;
  state.remaining = state.minutes[mode] * 60;
  state.deadline = null;
  renderClock();
  save();
}

function nextMode() {
  if (state.mode !== 'focus') return 'focus';
  return state.completed === dots.length ? 'long' : 'short';
}

function tick() {
  if (!state.deadline) return;
  const seconds = Math.ceil((state.deadline - Date.now()) / 1000);
  if (seconds > 0) {
    if (seconds !== state.remaining) {
      state.remaining = seconds;
      renderTime();
    }
    return;
  }

  const focused = state.mode === 'focus';
  if (focused) {
    const date = new Date(state.deadline).toLocaleDateString('pt-BR');
    const day = state.history[date] ??= { sessions: 0, minutes: 0 };
    day.sessions++;
    day.minutes += state.minutes.focus;
    state.completed++;
  }
  setMode(nextMode());
  get('notice').textContent = focused ? 'Foco concluído. Hora da pausa.' : 'Pausa concluída. Hora de focar.';
  time.dispatchEvent(new Event('complete'));
}

modes.forEach(button => {
  button.onclick = () => {
    if (state.mode !== button.dataset.mode) setMode(button.dataset.mode);
  };
});
get('reset').onclick = () => setMode(state.mode);
get('skip').onclick = () => setMode(nextMode());
start.onclick = () => {
  if (state.deadline) {
    tick();
    state.deadline = null;
  } else {
    state.deadline = Date.now() + state.remaining * 1000;
  }
  renderClock();
  save();
};
document.addEventListener('visibilitychange', tick);

get('settings').onclick = () => {
  for (const input of preferences.querySelectorAll('input')) {
    input.value = state.minutes[input.name];
  }
  preferences.showModal();
};

preferences.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const previous = state.minutes[state.mode];
  for (const input of preferences.querySelectorAll('input')) {
    state.minutes[input.name] = input.valueAsNumber;
  }
  if (state.minutes[state.mode] !== previous) setMode(state.mode);
  else save();
  preferences.close();
};

get('history').onclick = () => {
  const body = get('stats').querySelector('tbody');
  body.replaceChildren();
  const date = new Date();
  for (let i = 0; i < 7; i++) {
    const key = date.toLocaleDateString('pt-BR');
    const day = state.history[key];
    const row = body.insertRow();
    row.insertCell().textContent = i === 0 ? 'Hoje' : key.slice(0, 5);
    row.insertCell().textContent = day?.sessions ?? 0;
    row.insertCell().textContent = day?.minutes ?? 0;
    date.setDate(date.getDate() - 1);
  }
  get('stats').showModal();
};

// Tarefas
function updateCount() {
  const count = state.tasks.filter(task => task.done).length;
  get('count').textContent = count + '/' + state.tasks.length;
  get('empty').hidden = state.tasks.length > 0;
}

function renderTasks() {
  taskList.replaceChildren();
  for (const task of state.tasks) {
    const row = get('task-row').content.firstElementChild.cloneNode(true);
    const checkbox = row.querySelector('input');
    const remove = row.querySelector('button');
    row.querySelector('span').textContent = task.text;
    checkbox.checked = task.done;
    checkbox.onchange = () => {
      task.done = checkbox.checked;
      updateCount();
      save();
    };
    remove.setAttribute('aria-label', 'Remover ' + task.text);
    remove.onclick = () => removeTask(task);
    taskList.append(row);
  }
  updateCount();
}

function removeTask(task) {
  const index = state.tasks.indexOf(task);
  state.tasks.splice(index, 1);
  renderTasks();
  save();
  get('undo-row').hidden = false;
  get('undo').focus();
  get('undo').onclick = () => {
    state.tasks.splice(index, 0, task);
    get('undo-row').hidden = true;
    renderTasks();
    save();
    taskList.children[index].querySelector('input').focus();
  };
}

get('add').onclick = () => taskDialog.showModal();
taskDialog.querySelector('form').onsubmit = event => {
  event.preventDefault();
  const name = get('task-name');
  if (!name.value.trim()) return;
  state.tasks.unshift({ text: name.value.trim(), done: false });
  name.value = '';
  get('undo-row').hidden = true;
  renderTasks();
  save();
  taskDialog.close();
};

renderTheme();
renderTasks();
renderClock();
tick();
