export const SOUND_BUTTONS = [
  { id: "beep", label: "Beep", frequency: 880, duration: 0.12, type: "sine" },
  { id: "alert", label: "Alert", frequency: 660, duration: 0.32, type: "square" },
  { id: "confirm", label: "Confirm", frequency: 523.25, duration: 0.18, type: "triangle" },
  { id: "low", label: "Low tone", frequency: 130.81, duration: 0.35, type: "sawtooth" },
  { id: "high", label: "High tone", frequency: 1046.5, duration: 0.16, type: "sine" },
  { id: "double", label: "Double beep", sequence: [[740, 0.1], [988, 0.13]] }
];

export function playSound(engine, sound) {
  if (!engine?.context) throw new Error("Сначала запусти аудиодвижок.");
  if (sound.sequence) {
    let offset = 0;
    for (const [frequency, duration] of sound.sequence) {
      setTimeout(() => engine.createTone(frequency, duration, "sine"), offset);
      offset += duration * 1000 + 65;
    }
  } else {
    engine.createTone(sound.frequency, sound.duration, sound.type);
  }
}
