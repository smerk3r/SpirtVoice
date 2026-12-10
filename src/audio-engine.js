import { SoundTouchNode } from "@soundtouchjs/audio-worklet";
import processorUrl from "@soundtouchjs/audio-worklet/processor?url";

const PRESETS = {
  natural: { label: "Natural", low: 0, high: 0, drive: 0, echo: 0, reverb: 0, pitch: 0 },
  radio: { label: "Radio", low: -8, high: -5, drive: 0.18, echo: 0, reverb: 0.04, pitch: -2 },
  deep: { label: "Deep tone", low: 7, high: -3, drive: 0.05, echo: 0, reverb: 0.02, pitch: -6 },
  bright: { label: "Bright", low: -2, high: 7, drive: 0.02, echo: 0, reverb: 0.03, pitch: 3 },
  space: { label: "Space echo", low: 0, high: 2, drive: 0.04, echo: 0.48, reverb: 0.42, pitch: 1 },
  robot: { label: "Robot", low: -2, high: 4, drive: 0.62, echo: 0.08, reverb: 0.05, pitch: 5 }
};

function makeDistortion(amount) {
  const curve = new Float32Array(44100);
  const k = 1 + amount * 90;
  for (let i = 0; i < curve.length; i++) {
    const x = (i * 2) / (curve.length - 1) - 1;
    curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

export class SpirtVoiceEngine {
  constructor() {
    this.context = null;
    this.stream = null;
    this.nodes = null;
    this.output = null;
    this.outputElement = null;
  }

  async start(deviceId, outputDeviceId = "") {
    if (this.context) this.stop();
    const constraints = {
      audio: deviceId
        ? { deviceId: { exact: deviceId }, echoCancellation: false, noiseSuppression: false, autoGainControl: false }
        : true
    };
    this.stream = await navigator.mediaDevices.getUserMedia(constraints);
    this.context = new AudioContext();
    await this.context.resume();

    try {
      await SoundTouchNode.register(this.context, processorUrl);
      const source = this.context.createMediaStreamSource(this.stream);
      const pitchNode = new SoundTouchNode({ context: this.context });
      const low = this.context.createBiquadFilter();
      low.type = "lowshelf";
      low.frequency.value = 180;
      const high = this.context.createBiquadFilter();
      high.type = "highshelf";
      high.frequency.value = 3200;
      const shaper = this.context.createWaveShaper();
      shaper.oversample = "4x";
      const delay = this.context.createDelay(1.2);
      const feedback = this.context.createGain();
      const delayMix = this.context.createGain();
      const dry = this.context.createGain();
      const convolver = this.context.createConvolver();
      convolver.buffer = this.createImpulse(1.8, 2.2);
      const reverbMix = this.context.createGain();
      const master = this.context.createGain();
      const analyser = this.context.createAnalyser();
      analyser.fftSize = 1024;

      source.connect(pitchNode).connect(low).connect(high).connect(shaper);
      shaper.connect(dry).connect(master);
      shaper.connect(delay);
      delay.connect(delayMix).connect(master);
      delay.connect(feedback).connect(delay);
      shaper.connect(convolver);
      convolver.connect(reverbMix).connect(master);
      master.connect(analyser);

      this.outputStream = this.context.createMediaStreamDestination();
      analyser.connect(this.outputStream);
      this.outputElement = new Audio();
      this.outputElement.srcObject = this.outputStream.stream;
      this.outputElement.autoplay = true;
      if (outputDeviceId && typeof this.outputElement.setSinkId === "function") {
        await this.outputElement.setSinkId(outputDeviceId);
      }
      await this.outputElement.play();

      this.nodes = { pitchNode, low, high, shaper, delay, feedback, delayMix, dry, reverbMix, master, analyser };
      this.output = outputDeviceId;
      this.setPreset("natural");
      return { sampleRate: this.context.sampleRate };
    } catch (error) {
      this.stop();
      throw new Error("Не удалось запустить обработчик голоса: " + error.message);
    }
  }

  createImpulse(seconds, decay) {
    const rate = this.context.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = this.context.createBuffer(2, length, rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
    return impulse;
  }

  setPreset(name) {
    const preset = PRESETS[name] || PRESETS.natural;
    this.setParameters(preset);
    return preset.label;
  }

  setParameters({ low = 0, high = 0, drive = 0, echo = 0, reverb = 0, pitch = 0 } = {}) {
    if (!this.nodes) return;
    const t = this.context.currentTime;
    this.nodes.pitchNode.pitchSemitones.setTargetAtTime(Math.max(-12, Math.min(12, pitch)), t, 0.04);
    this.nodes.low.gain.setTargetAtTime(low, t, 0.025);
    this.nodes.high.gain.setTargetAtTime(high, t, 0.025);
    this.nodes.shaper.curve = drive <= 0 ? null : makeDistortion(Math.max(0, Math.min(1, drive)));
    this.nodes.delay.delayTime.setTargetAtTime(0.24, t, 0.025);
    this.nodes.feedback.gain.setTargetAtTime(Math.min(0.72, echo * 0.72), t, 0.025);
    this.nodes.delayMix.gain.setTargetAtTime(echo, t, 0.025);
    this.nodes.reverbMix.gain.setTargetAtTime(reverb, t, 0.025);
  }

  createTone(frequency = 440, duration = 0.22, type = "sine") {
    if (!this.context) throw new Error("Сначала запусти аудиодвижок.");
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, this.context.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration + 0.03);
  }

  stop() {
    if (this.stream) this.stream.getTracks().forEach(track => track.stop());
    this.stream = null;
    if (this.outputElement) { this.outputElement.pause(); this.outputElement.srcObject = null; }
    this.outputElement = null;
    if (this.context) this.context.close();
    this.context = null;
    this.nodes = null;
  }
}

export const VOICE_PRESETS = Object.freeze({ ...PRESETS });
