import type { SurgicalToolId } from "./osteo-surgery-sim.ts";

export type SurgicalSoundKind = SurgicalToolId | "warn" | "complete" | "measure" | "tap";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function tone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0,
) {
  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + Math.min(0.015, durationSec * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/** Sintetiza efectos de audio quirúrgico 100 % offline con Web Audio API. */
export function playSurgicalSound(kind: SurgicalSoundKind, enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    switch (kind) {
      case "tap":
        tone(ctx, 640, 780, 0.055, "sine", 0.05);
        break;
      case "clamp":
        // Doble clic metálico de cremallera quirúrgica.
        tone(ctx, 980, 680, 0.045, "triangle", 0.08, 0);
        tone(ctx, 1180, 820, 0.05, "triangle", 0.09, 0.075);
        break;
      case "kwire":
        tone(ctx, 420, 620, 0.16, "sawtooth", 0.035, 0);
        tone(ctx, 1320, 1480, 0.06, "sine", 0.05, 0.12);
        break;
      case "implant":
        // Acople metálico limpio sobre cortical.
        tone(ctx, 480, 320, 0.11, "triangle", 0.09, 0);
        tone(ctx, 960, 720, 0.09, "sine", 0.06, 0.03);
        break;
      case "drill":
        // Zumbido motorizado con rampa descendente.
        tone(ctx, 210, 340, 0.16, "sawtooth", 0.045, 0);
        tone(ctx, 340, 190, 0.14, "sawtooth", 0.038, 0.16);
        break;
      case "depth-gauge":
      case "measure":
        tone(ctx, 880, 880, 0.05, "sine", 0.06, 0);
        tone(ctx, 1175, 1175, 0.07, "sine", 0.07, 0.065);
        break;
      case "screwdriver":
        // Giro progresivo y clic de torque.
        tone(ctx, 520, 560, 0.045, "triangle", 0.05, 0);
        tone(ctx, 580, 620, 0.045, "triangle", 0.05, 0.065);
        tone(ctx, 1480, 1100, 0.055, "square", 0.055, 0.14);
        break;
      case "caliper":
        tone(ctx, 290, 240, 0.18, "triangle", 0.05, 0);
        break;
      case "carm":
        // Pitido característico de fluoroscopia intraoperatoria.
        tone(ctx, 1046, 1046, 0.14, "sine", 0.07, 0);
        tone(ctx, 1318, 1318, 0.09, "sine", 0.05, 0.15);
        break;
      case "warn":
        tone(ctx, 330, 220, 0.14, "triangle", 0.075, 0);
        break;
      case "complete":
        tone(ctx, 523.25, 523.25, 0.11, "sine", 0.07, 0);
        tone(ctx, 659.25, 659.25, 0.11, "sine", 0.07, 0.1);
        tone(ctx, 783.99, 783.99, 0.18, "sine", 0.08, 0.2);
        break;
    }
  } catch {
    // Nunca interrumpir interacción clínica si el dispositivo bloquea Web Audio.
  }
}
