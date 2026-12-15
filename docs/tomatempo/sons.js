// Ambientes sintetizados no navegador, sem downloads ou reprodução automática.
const volume = document.getElementById('volume');
const mute = document.getElementById('mute');
const soundError = document.getElementById('audio-error');
let audio;
let master;
let lastVolume = 50;

function updateVolume() {
  const value = volume.valueAsNumber;
  if (value) lastVolume = value;
  if (master) master.gain.setTargetAtTime(value / 100, audio.currentTime, .025);
  volume.style.setProperty('--level', value + '%');
  document.querySelector('output').value = value + '%';
  mute.setAttribute('aria-pressed', value === 0);
}

volume.oninput = updateVolume;
mute.onclick = () => {
  volume.value = volume.valueAsNumber ? 0 : lastVolume;
  updateVolume();
};

async function enableAudio() {
  if (!audio) {
    audio = new AudioContext();
    master = audio.createGain();
    master.connect(audio.destination);
    updateVolume();
  }
  if (audio.state === 'suspended') await audio.resume();
}

// Ruído filtrado para vento, água e fogo, com envelopes para ondas, aves e estalos.
function ambience(type) {
  const rate = audio.sampleRate;
  const buffer = audio.createBuffer(1, rate * 16, rate);
  const samples = buffer.getChannelData(0);
  let low = 0;
  let crackle = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const noise = Math.random() * 2 - 1;
    low += .045 * (noise - low);
    let sample;
    switch (type) {
      case 'rain':
        sample = low * .5 + noise * .09;
        break;
      case 'waves':
        sample = (low + noise * .065) * (.6 - .4 * Math.cos(t * Math.PI / 4));
        break;
      case 'forest': {
        const chirp = t % 3.7;
        sample = low * .34;
        if (chirp < .36) {
          const phase = 2200 * chirp + 850 * chirp ** 2 + 4 * Math.sin(50 * chirp);
          sample += .035 * Math.sin(2 * Math.PI * phase) * Math.sin(Math.PI * chirp / .36) ** 2;
        }
        break;
      }
      case 'fire':
        if (Math.random() < 7 / rate) crackle = Math.random() * .38;
        crackle *= .992;
        sample = low * .4 + noise * crackle;
        break;
    }
    samples[i] = sample * Math.min(1, t * 50, (16 - t) * 50);
  }
  return buffer;
}

document.querySelectorAll('[data-sound]').forEach(button => {
  let source;
  button.onclick = async () => {
    if (source) {
      source.stop();
      source = null;
      button.setAttribute('aria-pressed', 'false');
      return;
    }
    try {
      await enableAudio();
      if (source) return;
      source = audio.createBufferSource();
      source.buffer = ambience(button.dataset.sound);
      source.loop = true;
      source.connect(master);
      source.start();
      button.setAttribute('aria-pressed', 'true');
      soundError.hidden = true;
    } catch {
      source = null;
      soundError.hidden = false;
    }
  };
});

// O navegador requer interação para liberar o aviso sonoro do temporizador.
document.getElementById('start').addEventListener('click', () => {
  enableAudio().catch(() => { soundError.hidden = false; });
});
document.getElementById('time').addEventListener('complete', () => {
  if (!audio) return;
  const bell = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  bell.frequency.value = 660;
  bell.frequency.setValueAtTime(880, now + .2);
  gain.gain.value = .28;
  gain.gain.exponentialRampToValueAtTime(.001, now + 1.4);
  bell.connect(gain).connect(master);
  bell.start();
  bell.stop(now + 1.4);
});
