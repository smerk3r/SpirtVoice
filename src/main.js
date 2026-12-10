import "./style.css";
import { SpirtVoiceEngine, VOICE_PRESETS } from "./audio-engine.js";
import { SOUND_BUTTONS, playSound } from "./soundboard.js";

const voiceEngine = new SpirtVoiceEngine();

const app = document.querySelector("#app");

const state = {
  devices: [],
  microphoneId: localStorage.getItem("spirtvoice.microphone") || "",
  outputId: localStorage.getItem("spirtvoice.output") || "",
  stream: null,
  testAudio: null,
  testing: false
};

const icons = {
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg>',
  headphones: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="2" y="13" width="5" height="8" rx="2"/><rect x="17" y="13" width="5" height="8" rx="2"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"/></svg>',
  volume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/></svg>'
};

function render() {
  app.innerHTML = `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand"><div class="brand-mark">S<span>✦</span></div><div><b>SpirtVoice</b><small>VOICE STUDIO</small></div></div>
        <div class="nav-label">WORKSPACE</div>
        <button class="nav-item active">◎ <span>Главная</span></button>
        <button class="nav-item">♫ <span>Голоса</span></button>
        <button class="nav-item">▧ <span>Soundboard</span></button>
        <button class="nav-item">✧ <span>Редактор эффектов</span></button>
        <div class="nav-label second">НАСТРОЙКИ</div>
        <button class="nav-item">⚙ <span>Устройства</span></button>
        <div class="sidebar-bottom"><div class="user-avatar">S</div><div><b>Локальный профиль</b><small>Настройки на этом ПК</small></div><span class="dots">•••</span></div>
      </aside>
      <main class="content">
        <header class="topbar"><div><span class="eyebrow">НАСТРОЙКА АУДИО</span><h1>Твои устройства</h1></div><div class="top-actions"><span class="status-dot"></span><span>Аудиосистема</span><button class="icon-btn" id="refresh" title="Обновить устройства">${icons.refresh}</button></div></header>
        <section class="intro"><div class="intro-icon">♫</div><div><h2>Сначала настроим звук</h2><p>Выбери микрофон, через который SpirtVoice будет получать голос, и наушники или другое устройство, куда выводить звук.</p></div></section>
        <section class="device-grid">
          <article class="device-card">
            <div class="device-heading"><div class="device-icon purple">${icons.mic}</div><div><h3>Микрофон</h3><p>Устройство ввода голоса</p></div><span class="required">ОБЯЗАТЕЛЬНО</span></div>
            <label for="micSelect">Выбери микрофон</label><select id="micSelect"><option value="">Поиск устройств…</option></select>
            <div class="device-hint">Например: микрофон гарнитуры, USB-микрофон или встроенный микрофон ноутбука.</div>
            <button class="secondary-btn" id="micTest">▶ <span>Проверить микрофон</span></button>
            <div class="level-wrap"><div class="level-label"><span>Уровень сигнала</span><span id="levelText">Ожидание</span></div><div class="meter"><i id="levelBar"></i></div></div>
          </article>
          <article class="device-card">
            <div class="device-heading"><div class="device-icon blue">${icons.headphones}</div><div><h3>Наушники / выход</h3><p>Куда выводить звук</p></div><span class="required">ОБЯЗАТЕЛЬНО</span></div>
            <label for="outputSelect">Выбери устройство вывода</label><select id="outputSelect"><option value="">Поиск устройств…</option></select>
            <div class="device-hint">Выбери наушники, гарнитуру или колонки. Для проверки браузер может запросить разрешение на звук.</div>
            <button class="secondary-btn" id="outputTest">▶ <span>Проверить вывод</span></button>
            <div class="output-note">${icons.volume}<span>Совет: для общения и игр лучше использовать наушники, чтобы избежать эха.</span></div>
          </article>
        </section>
        <div class="bottom-row"><button class="text-btn" id="autoDetect">Автоматически определить</button><div class="bottom-right"><span id="saveStatus">Выбери оба устройства, чтобы продолжить</span><button class="primary-btn" id="continue" disabled>Сохранить и продолжить <span>→</span></button></div></div>
        <div class="footnote">Устройства можно будет изменить позже в настройках SpirtVoice.</div>
      </main>
    </div>`;

  document.querySelector("#micSelect").addEventListener("change", e => {
    state.microphoneId = e.target.value; updateContinue();
  });
  document.querySelector("#outputSelect").addEventListener("change", e => {
    state.outputId = e.target.value; updateContinue();
  });
  document.querySelector("#refresh").addEventListener("click", loadDevices);
  document.querySelector("#autoDetect").addEventListener("click", autoDetect);
  document.querySelector("#micTest").addEventListener("click", toggleMicTest);
  document.querySelector("#outputTest").addEventListener("click", testOutput);
  document.querySelector("#continue").addEventListener("click", saveDevices);
}

function updateContinue() {
  const ready = Boolean(state.microphoneId && state.outputId);
  document.querySelector("#continue").disabled = !ready;
  document.querySelector("#saveStatus").textContent = ready ? "Оба устройства выбраны" : "Выбери оба устройства, чтобы продолжить";
}

async function loadDevices() {
  const mic = document.querySelector("#micSelect");
  const out = document.querySelector("#outputSelect");
  if (!navigator.mediaDevices?.enumerateDevices) {
    mic.innerHTML = '<option value="">Аудиоустройства недоступны</option>';
    out.innerHTML = '<option value="">Аудиоустройства недоступны</option>';
    return;
  }
  try {
    // Ask permission once so browsers/Electron can reveal device labels.
    const permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    permissionStream.getTracks().forEach(track => track.stop());
    state.devices = await navigator.mediaDevices.enumerateDevices();
    fillSelect(mic, state.devices.filter(d => d.kind === "audioinput"), state.microphoneId, "Выбери микрофон");
    fillSelect(out, state.devices.filter(d => d.kind === "audiooutput"), state.outputId, "Выбери наушники или выход");
    if (!state.microphoneId) {
      const defaultMic = state.devices.find(d => d.kind === "audioinput" && d.deviceId === "default");
      if (defaultMic) state.microphoneId = defaultMic.deviceId;
    }
    if (!state.outputId) {
      const defaultOut = state.devices.find(d => d.kind === "audiooutput" && d.deviceId === "default");
      if (defaultOut) state.outputId = defaultOut.deviceId;
    }
    mic.value = state.microphoneId;
    out.value = state.outputId;
    updateContinue();
  } catch (error) {
    mic.innerHTML = '<option value="">Разреши доступ к микрофону</option>';
    out.innerHTML = '<option value="">Устройства не загружены</option>';
    document.querySelector("#saveStatus").textContent = "Не удалось получить список устройств. Проверь разрешения ОС.";
  }
}

function fillSelect(select, devices, selected, placeholder) {
  select.innerHTML = "";
  const first = document.createElement("option");
  first.value = ""; first.textContent = placeholder; select.append(first);
  devices.forEach((device, index) => {
    const option = document.createElement("option");
    option.value = device.deviceId;
    option.textContent = device.label || (device.deviceId === "default" ? "Системное устройство по умолчанию" : `Аудиоустройство ${index + 1}`);
    select.append(option);
  });
  if (devices.some(d => d.deviceId === selected)) select.value = selected;
}

async function autoDetect() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(t => t.stop());
    await loadDevices();
    const mic = state.devices.find(d => d.kind === "audioinput" && d.deviceId === "default");
    const out = state.devices.find(d => d.kind === "audiooutput" && d.deviceId === "default");
    if (mic) state.microphoneId = mic.deviceId;
    if (out) state.outputId = out.deviceId;
    document.querySelector("#micSelect").value = state.microphoneId;
    document.querySelector("#outputSelect").value = state.outputId;
    updateContinue();
  } catch { document.querySelector("#saveStatus").textContent = "Разреши доступ к микрофону в настройках системы."; }
}

async function toggleMicTest() {
  const button = document.querySelector("#micTest");
  if (state.stream) {
    state.stream.getTracks().forEach(t => t.stop()); state.stream = null;
    button.innerHTML = "▶ <span>Проверить микрофон</span>";
    document.querySelector("#levelBar").style.width = "0%";
    document.querySelector("#levelText").textContent = "Ожидание";
    return;
  }
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ audio: state.microphoneId ? { deviceId: { exact: state.microphoneId } } : true });
    button.innerHTML = "■ <span>Остановить проверку</span>";
    document.querySelector("#levelText").textContent = "Микрофон работает";
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    const source = context.createMediaStreamSource(state.stream);
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const tick = () => {
      if (!state.stream) { context.close(); return; }
      analyser.getByteTimeDomainData(data);
      let sum = 0; for (const v of data) sum += (v - 128) ** 2;
      const rms = Math.sqrt(sum / data.length);
      document.querySelector("#levelBar").style.width = Math.min(100, rms * 1.8) + "%";
      requestAnimationFrame(tick);
    };
    tick();
  } catch { document.querySelector("#levelText").textContent = "Не удалось открыть микрофон"; }
}

async function testOutput() {
  try {
    const audio = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=");
    if (typeof audio.setSinkId === "function" && state.outputId) await audio.setSinkId(state.outputId);
    await audio.play().catch(() => {});
    document.querySelector("#saveStatus").textContent = "Устройство вывода выбрано. Для полноценной проверки добавим тестовый сигнал.";
  } catch { document.querySelector("#saveStatus").textContent = "Не удалось выбрать это устройство вывода."; }
}

function saveDevices() {
  localStorage.setItem("spirtvoice.microphone", state.microphoneId);
  localStorage.setItem("spirtvoice.output", state.outputId);
  showStudio();
}

function showStudio() {
  const content = document.querySelector(".content");
  content.innerHTML = `
    <header class="topbar"><div><span class="eyebrow">SPIRТVOICE AUDIO ENGINE</span><h1>Voice Studio</h1></div><div class="top-actions"><span class="status-dot" id="engineDot" style="background:#777"></span><span id="engineStatus">Движок остановлен</span></div></header>
    <section class="intro"><div class="intro-icon">♫</div><div><h2>Обработка голоса в реальном времени</h2><p>Запусти микрофон, выбери пресет и настрой эффекты. Обработка выполняется локально в приложении.</p></div></section>
    <section class="studio-grid">
      <article class="device-card studio-card"><div class="device-heading"><div class="device-icon purple">\${icons.mic}</div><div><h3>Голосовые пресеты</h3><p>Эквалайзер, перегрузка, эхо и реверберация</p></div></div>
        <label for="presetSelect">Пресет</label><select id="presetSelect">\${Object.entries(VOICE_PRESETS).map(([id,p]) => `<option value="\${id}">\${p.label}</option>`).join("")}</select>
        <div class="studio-control"><label for="lowControl">Низкие частоты</label><input id="lowControl" type="range" min="-12" max="12" value="0"><output id="lowValue">0 dB</output></div>
        <div class="studio-control"><label for="highControl">Высокие частоты</label><input id="highControl" type="range" min="-12" max="12" value="0"><output id="highValue">0 dB</output></div>
        <div class="studio-control"><label for="driveControl">Робот / перегрузка</label><input id="driveControl" type="range" min="0" max="100" value="0"><output id="driveValue">0%</output></div>
        <div class="studio-control"><label for="echoControl">Эхо</label><input id="echoControl" type="range" min="0" max="100" value="0"><output id="echoValue">0%</output></div>
        <div class="studio-control"><label for="reverbControl">Реверберация</label><input id="reverbControl" type="range" min="0" max="100" value="0"><output id="reverbValue">0%</output></div>
        <button class="primary-btn" id="engineToggle">▶ Запустить обработку</button>
        <p class="device-hint">Это первая версия DSP-движка с эффектами. AI-клонирование и виртуальный микрофон пока не реализованы.</p>
      </article>
      <article class="device-card studio-card"><div class="device-heading"><div class="device-icon blue">\${icons.volume}</div><div><h3>Soundboard</h3><p>Встроенные тестовые звуки</p></div></div>
        <div class="sound-grid">\${SOUND_BUTTONS.map(sound => `<button class="sound-button" data-sound="\${sound.id}">♫ \${sound.label}</button>`).join("")}</div>
        <div class="output-note">Звуки генерируются аудиодвижком. Собственные WAV/MP3-файлы и горячие клавиши добавим отдельным этапом.</div>
        <button class="secondary-btn" id="backDevices">← Настройки устройств</button>
      </article>
    </section>`;
  const controls = ["low","high","drive","echo","reverb"];
  const apply = () => {
    const params = {
      low: Number(document.querySelector("#lowControl").value),
      high: Number(document.querySelector("#highControl").value),
      drive: Number(document.querySelector("#driveControl").value) / 100,
      echo: Number(document.querySelector("#echoControl").value) / 100,
      reverb: Number(document.querySelector("#reverbControl").value) / 100
    };
    for (const [key,value] of Object.entries(params)) {
      document.querySelector("#" + key + "Value").textContent = key === "low" || key === "high" ? value + " dB" : Math.round(value * 100) + "%";
    }
    voiceEngine.setParameters(params);
    document.querySelector("#presetSelect").value = "natural";
  };
  document.querySelector("#presetSelect").addEventListener("change", event => {
    const p = VOICE_PRESETS[event.target.value];
    for (const [key,value] of Object.entries(p)) {
      const input = document.querySelector("#" + key + "Control");
      if (input) input.value = key === "drive" || key === "echo" || key === "reverb" ? value * 100 : value;
    }
    apply();
  });
  for (const key of controls) document.querySelector("#" + key + "Control").addEventListener("input", apply);
  document.querySelector("#engineToggle").addEventListener("click", async () => {
    const button = document.querySelector("#engineToggle");
    try {
      if (voiceEngine.context) {
        voiceEngine.stop();
        button.textContent = "▶ Запустить обработку";
        document.querySelector("#engineStatus").textContent = "Движок остановлен";
        document.querySelector("#engineDot").style.background = "#777";
      } else {
        await voiceEngine.start(state.microphoneId, state.outputId);
        apply();
        button.textContent = "■ Остановить обработку";
        document.querySelector("#engineStatus").textContent = "Микрофон обрабатывается";
        document.querySelector("#engineDot").style.background = "#56d6a0";
      }
    } catch (error) {
      document.querySelector("#engineStatus").textContent = "Ошибка: " + error.message;
    }
  });
  document.querySelectorAll("[data-sound]").forEach(button => button.addEventListener("click", () => {
    try { playSound(voiceEngine, SOUND_BUTTONS.find(s => s.id === button.dataset.sound)); }
    catch (error) { document.querySelector("#engineStatus").textContent = error.message; }
  }));
  document.querySelector("#backDevices").addEventListener("click", () => { render(); loadDevices(); });
}

render();
loadDevices();
