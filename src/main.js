import "./style.css";
import { SpirtVoiceEngine, VOICE_PRESETS } from "./audio-engine.js";
import { SOUND_BUTTONS, playSound } from "./soundboard.js";

const engine = new SpirtVoiceEngine();
const state = {
  devices: [],
  micId: localStorage.getItem("spirtvoice.microphone") || "",
  outputId: localStorage.getItem("spirtvoice.output") || "",
  activePreset: "natural",
  running: false,
  tab: "voice"
};

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const presetInfo = {
  natural: { icon: "◉", desc: "Чистый голос без обработки", tag: "ORIGINAL" },
  radio: { icon: "▣", desc: "Плотный голос в стиле радио", tag: "CLASSIC" },
  deep: { icon: "▼", desc: "Более низкий тембр", tag: "PITCH" },
  bright: { icon: "✦", desc: "Яркий и чёткий звук", tag: "STUDIO" },
  space: { icon: "✧", desc: "Объёмное эхо и пространство", tag: "AMBIENT" },
  robot: { icon: "⌁", desc: "Электронный роботизированный эффект", tag: "FX" }
};

function render() {
  const presets = Object.entries(VOICE_PRESETS).map(([id, preset]) => {
    const info = presetInfo[id] || { icon: "♫", desc: "Голосовой эффект", tag: "VOICE" };
    return `<button class="voice-card ${id === state.activePreset ? "selected" : ""}" data-preset="${id}">
      <span class="voice-card-art art-${id}"><span>${info.icon}</span><i></i></span>
      <span class="voice-card-copy"><b>${escapeHtml(preset.label)}</b><small>${info.desc}</small><em>${info.tag}</em></span>
      <span class="voice-card-check">✓</span>
    </button>`;
  }).join("");

  const sounds = SOUND_BUTTONS.map((sound) => `<button class="sound-tile" data-sound="${escapeHtml(sound.id)}"><span>♫</span><b>${escapeHtml(sound.label)}</b><small>PLAY SOUND</small></button>`).join("");

  $("#app").innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand"><div class="brand-icon">S<span>✦</span></div><div><b>SpirtVoice</b><small>VOICE CHANGER</small></div></div>
        <div class="side-caption">WORKSPACE</div>
        <button class="side-link active" data-tab="voice"><span class="side-symbol">◉</span>Voicebox <kbd>1</kbd></button>
        <button class="side-link" data-tab="sound"><span class="side-symbol">♫</span>Soundboard <kbd>2</kbd></button>
        <button class="side-link" data-tab="lab"><span class="side-symbol">✧</span>Voice Lab</button>
        <div class="side-caption settings-caption">PREFERENCES</div>
        <button class="side-link" data-tab="settings"><span class="side-symbol">⚙</span>Settings</button>
        <div class="sidebar-spacer"></div>
        <div class="sidebar-promo"><div class="promo-orb">✦</div><b>Make your voice yours.</b><p>Choose an effect and make every conversation sound different.</p></div>
        <div class="profile-row"><div class="profile-avatar">S</div><div><b>SpirtVoice User</b><small>LOCAL PROFILE</small></div><span class="profile-more">•••</span></div>
      </aside>

      <main class="main-area">
        <header class="topbar">
          <div class="crumb"><span>SPIRТVOICE</span><i>/</i><b id="crumbCurrent">Voicebox</b></div>
          <div class="topbar-right"><span class="build-pill"><i></i> DESKTOP</span><button class="top-icon" id="refreshDevices" title="Обновить устройства">↻</button><div class="top-avatar">S</div></div>
        </header>

        <section class="page-head">
          <div><div class="eyebrow">YOUR SOUND. YOUR RULES.</div><h1 id="pageTitle">Voicebox<span>.</span></h1><p id="pageSubtitle">Выбери голос и включи эффекты в реальном времени.</p></div>
          <div class="head-actions"><div class="audio-status"><i id="statusDot"></i><span id="engineStatus">ENGINE OFF</span></div><button class="go-live" id="engineToggle"><span>▶</span> GO LIVE</button></div>
        </section>

        <section class="voice-layout" id="voicePage">
          <div class="main-column">
            <div class="section-title"><div><span class="section-kicker">01 / VOICE COLLECTION</span><h2>Choose your voice</h2></div><span class="muted-count">6 EFFECTS</span></div>
            <div class="voice-grid">${presets}</div>

            <div class="section-title effects-title"><div><span class="section-kicker">02 / FINE TUNING</span><h2>Customize your sound</h2></div><button class="reset-btn" id="resetEffects">↺ Reset</button></div>
            <div class="effects-panel">
              <div class="effect-row"><div><b>Voice pitch</b><small>Измени высоту голоса в реальном времени</small></div><input id="pitchControl" type="range" min="-12" max="12" value="0"><output id="pitchValue">0 st</output></div>\n              <div class="effect-row"><div><b>Low frequencies</b><small>Make the voice deeper or lighter</small></div><input id="lowControl" type="range" min="-12" max="12" value="0"><output id="lowValue">0 dB</output></div>
              <div class="effect-row"><div><b>High frequencies</b><small>Adjust clarity and brightness</small></div><input id="highControl" type="range" min="-12" max="12" value="0"><output id="highValue">0 dB</output></div>
              <div class="effect-row"><div><b>Robot / distortion</b><small>Add a digital edge</small></div><input id="driveControl" type="range" min="0" max="100" value="0"><output id="driveValue">0%</output></div>
              <div class="effect-row"><div><b>Echo</b><small>Repeat the sound</small></div><input id="echoControl" type="range" min="0" max="100" value="0"><output id="echoValue">0%</output></div>
              <div class="effect-row"><div><b>Reverb</b><small>Add room and space</small></div><input id="reverbControl" type="range" min="0" max="100" value="0"><output id="reverbValue">0%</output></div>
            </div>
          </div>

          <aside class="right-column">
            <div class="live-card">
              <div class="live-card-top"><span class="live-label"><i></i> LIVE VOICE</span><span class="live-wave">〰</span></div>
              <div class="orb-wrap"><div class="voice-orb"><div class="orb-core">S</div></div></div>
              <h3 id="activeVoiceName">Natural</h3><p id="activeVoiceDesc">Your original voice, clear and natural.</p>
              <button class="live-button" id="liveCardButton">▶ Start voice changer</button>
              <div class="live-foot"><span>PROCESSING</span><b>ON THIS DEVICE</b></div>
            </div>
            <div class="device-panel">
              <div class="device-panel-head"><b>Audio devices</b><span>⚙</span></div>
              <label for="micSelect">MICROPHONE INPUT</label><select id="micSelect"><option>Loading devices…</option></select>
              <label for="outputSelect">VIRTUAL MIC OUTPUT</label><select id="outputSelect"><option>Loading devices…</option></select>
              <div class="virtual-mic-note"><span class="virtual-mic-icon">⌁</span><div><b>SpirtVoice Virtual Mic</b><small id="virtualMicHint">Вывод обработанного голоса в выбранное устройство. Для виртуального микрофона нужен аудиодрайвер.</small></div></div>
              <div class="input-meter"><div class="meter-head"><span>INPUT LEVEL</span><b id="levelText">IDLE</b></div><div class="meter-track"><i id="levelBar"></i></div></div>
            </div>
          </aside>
        </section>

        <section class="sound-page hidden" id="soundPage"><div class="section-title"><div><span class="section-kicker">INSTANT AUDIO</span><h2>Soundboard</h2><p>Нажми на звук, чтобы воспроизвести его.</p></div></div><div class="sound-grid">${sounds}</div></section>
        <section class="lab-page hidden" id="labPage"><div class="section-title"><div><span class="section-kicker">CREATE YOUR OWN SOUND</span><h2>Voice Lab</h2></div></div><div class="lab-placeholder"><div class="lab-icon">✧</div><h3>Build your signature voice</h3><p>Настраивай эквалайзер, эхо, реверберацию и перегрузку в разделе Voicebox. Дополнительные AI-голоса появятся после интеграции отдельной модели.</p><button class="go-live" id="openVoicebox">OPEN VOICEBOX →</button></div></section>
        <section class="settings-page hidden" id="settingsPage"><div class="section-title"><div><span class="section-kicker">PREFERENCES</span><h2>Settings</h2></div></div><div class="settings-card"><h3>Audio permissions</h3><p>Для работы микрофона разреши SpirtVoice доступ к аудиоустройствам в Windows.</p><button class="reset-btn" id="settingsRefresh">↻ Refresh devices</button></div><div class="settings-card"><h3>About SpirtVoice</h3><p>Локальная обработка аудио. В этой версии доступны DSP-эффекты; виртуальный микрофон и AI voice conversion пока не реализованы.</p><span class="version-label">SPIRТVOICE DESKTOP · 0.1.0</span></div></section>

        <footer class="footer"><span>SPIRТVOICE DESKTOP</span><span>VOICE PROCESSING · LOCAL</span><span id="footerMessage">Ready when you are.</span></footer>
      </main>
    </div>`;

  bindEvents();
  loadDevices();
  applyPreset(state.activePreset);
}

function bindEvents() {
  document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => switchTab(button.dataset.tab)));
  document.querySelectorAll("[data-preset]").forEach((button) => button.addEventListener("click", () => {
    state.activePreset = button.dataset.preset;
    applyPreset(state.activePreset);
  }));
  document.querySelectorAll("[data-sound]").forEach((button) => button.addEventListener("click", () => {
    const sound = SOUND_BUTTONS.find((item) => item.id === button.dataset.sound);
    try { playSound(engine, sound); setFooter("Playing " + sound.label); }
    catch (error) { setFooter(error.message); }
  }));
  $("#engineToggle").addEventListener("click", toggleEngine);
  $("#liveCardButton").addEventListener("click", toggleEngine);
  $("#refreshDevices").addEventListener("click", loadDevices);
  $("#settingsRefresh").addEventListener("click", loadDevices);
  $("#openVoicebox").addEventListener("click", () => switchTab("voice"));
  $("#micSelect").addEventListener("change", (event) => {
    state.micId = event.target.value;
    localStorage.setItem("spirtvoice.microphone", state.micId);
  });
  $("#outputSelect").addEventListener("change", (event) => {
    state.outputId = event.target.value;
    localStorage.setItem("spirtvoice.output", state.outputId);
  });
  ["pitch", "low", "high", "drive", "echo", "reverb"].forEach((key) => $("#" + key + "Control").addEventListener("input", applyControls));
  $("#resetEffects").addEventListener("click", () => applyPreset(state.activePreset));
}

function switchTab(tab) {
  state.tab = tab;
  const pages = { voice: "#voicePage", sound: "#soundPage", lab: "#labPage", settings: "#settingsPage" };
  Object.entries(pages).forEach(([key, selector]) => $(selector).classList.toggle("hidden", key !== tab));
  document.querySelectorAll("[data-tab]").forEach((button) => button.classList.toggle("active", button.dataset.tab === tab));
  const names = { voice: "Voicebox", sound: "Soundboard", lab: "Voice Lab", settings: "Settings" };
  $("#crumbCurrent").textContent = names[tab];
  $("#pageTitle").innerHTML = names[tab] + "<span>.</span>";
  $("#pageSubtitle").textContent = ({
    voice: "Выбери голос и включи эффекты в реальном времени.",
    sound: "Мгновенные звуки для игр, общения и стримов.",
    lab: "Создай собственное звучание с помощью эффектов.",
    settings: "Настрой аудиоустройства SpirtVoice."
  })[tab];
  $("#pageHeadSpacer");
}

function applyPreset(id) {
  const preset = VOICE_PRESETS[id] || VOICE_PRESETS.natural;
  state.activePreset = id;
  $("#pitchControl").value = preset.pitch ?? 0;\n  $("#pitchControl").value = preset.pitch ?? 0;\n  $("#lowControl").value = preset.low;
  $("#highControl").value = preset.high;
  $("#driveControl").value = preset.drive * 100;
  $("#echoControl").value = preset.echo * 100;
  $("#reverbControl").value = preset.reverb * 100;
  document.querySelectorAll("[data-preset]").forEach((button) => button.classList.toggle("selected", button.dataset.preset === id));
  $("#activeVoiceName").textContent = preset.label;
  $("#activeVoiceDesc").textContent = (presetInfo[id] || {}).desc || "Voice effect selected.";
  applyControls();
}

function applyControls() {
  const params = {
    low: Number($("#lowControl").value),
    high: Number($("#highControl").value),
    drive: Number($("#driveControl").value) / 100,
    echo: Number($("#echoControl").value) / 100,
    reverb: Number($("#reverbControl").value) / 100
  };
  Object.entries(params).forEach(([key, value]) => {
    $("#" + key + "Value").textContent = key === "pitch" ? value + " st" : key === "low" || key === "high" ? value + " dB" : Math.round(value * 100) + "%";
  });
  engine.setParameters(params);
}

async function loadDevices() {
  if (!navigator.mediaDevices?.enumerateDevices) {
    fillDeviceSelect($("#micSelect"), [], "", "Audio input unavailable");
    fillDeviceSelect($("#outputSelect"), [], "", "Audio output unavailable");
    setFooter("Audio devices are not available in this environment.");
    return;
  }
  try {
    let permission;
    try {
      permission = await navigator.mediaDevices.getUserMedia({ audio: true });
      permission.getTracks().forEach((track) => track.stop());
    } catch { /* Device labels may remain hidden until permission is granted. */ }
    state.devices = await navigator.mediaDevices.enumerateDevices();
    const inputs = state.devices.filter((device) => device.kind === "audioinput");
    const outputs = state.devices.filter((device) => device.kind === "audiooutput");
    const cableInput = outputs.find((device) => /cable input|vb-audio/i.test(device.label));
    if (cableInput && (!state.outputId || !outputs.some((device) => device.deviceId === state.outputId))) state.outputId = cableInput.deviceId;
    if (!state.micId && inputs.length) state.micId = inputs[0].deviceId;
    if (!state.outputId && outputs.length) state.outputId = outputs[0].deviceId;
    fillDeviceSelect($("#micSelect"), inputs, state.micId, "Select microphone");
    fillDeviceSelect($("#outputSelect"), outputs, state.outputId, "Select virtual mic destination");
    const hint = $("#virtualMicHint");
    if (hint) {
      hint.textContent = cableInput
        ? "VB-CABLE найден. SpirtVoice отправит обработанный голос в CABLE Input; в Discord/игре выбери CABLE Output как микрофон."
        : "Виртуальный драйвер не найден. После установки аудиокабеля выбери его вход здесь; приложение-получатель увидит соответствующий выход как микрофон.";
    }
  } catch (error) {
    setFooter("Could not load audio devices: " + error.message);
  }
}

function fillDeviceSelect(select, devices, selected, placeholder) {
  select.innerHTML = "";
  const first = document.createElement("option");
  first.value = ""; first.textContent = placeholder; select.append(first);
  devices.forEach((device, index) => {
    const option = document.createElement("option");
    option.value = device.deviceId;
    option.textContent = device.label || (device.deviceId === "default" ? "System default" : "Audio device " + (index + 1));
    select.append(option);
  });
  if (devices.some((device) => device.deviceId === selected)) select.value = selected;
}

async function toggleEngine() {
  if (state.running) {
    engine.stop();
    state.running = false;
    updateEngineStatus(false);
    return;
  }
  try {
    state.micId = $("#micSelect").value || state.micId;
    state.outputId = $("#outputSelect").value || state.outputId;
    await engine.start(state.micId, state.outputId);
    applyControls();
    state.running = true;
    updateEngineStatus(true);
  } catch (error) {
    setFooter("Audio start failed: " + error.message);
    $("#engineStatus").textContent = "START FAILED";
  }
}

function updateEngineStatus(running) {
  $("#engineStatus").textContent = running ? "ENGINE LIVE" : "ENGINE OFF";
  $("#statusDot").classList.toggle("on", running);
  $("#engineToggle").innerHTML = running ? "<span>■</span> STOP LIVE" : "<span>▶</span> GO LIVE";
  $("#liveCardButton").textContent = running ? "■ Stop voice changer" : "▶ Start voice changer";
  $("#liveCardButton").classList.toggle("is-running", running);
  $(".live-card").classList.toggle("is-running", running);
  $("#levelText").textContent = running ? "LIVE" : "IDLE";
  setFooter(running ? "Your voice is being processed." : "Voice engine stopped.");
}

function setFooter(message) {
  const footer = $("#footerMessage");
  if (footer) footer.textContent = message;
}

render();
