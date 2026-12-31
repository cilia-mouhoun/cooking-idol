let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Autoplay policies may keep context suspended until user gesture
    });
  }
  return audioCtx;
}

/**
 * Plays a gentle, pleasant synthesized kitchen bell chime using the Web Audio API.
 * Works completely offline with zero external audio assets.
 */
export function playTimerChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 659.25, start: 0, duration: 0.45 }, // E5
    { freq: 783.99, start: 0.16, duration: 0.5 }, // G5
    { freq: 1046.5, start: 0.34, duration: 0.85 }, // C6
  ];

  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note.freq, now + note.start);

    gain.gain.setValueAtTime(0.0001, now + note.start);
    gain.gain.exponentialRampToValueAtTime(0.22, now + note.start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + note.start);
    osc.stop(now + note.start + note.duration + 0.05);
  }
}

export function triggerTimerNotification(label: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification('Cooking Idol — Timer Done!', {
        body: `${label} has finished. Check your stove!`,
        icon: '/misanga/misanga-cheer.png',
      });
    } catch {
      // Ignore notification errors in restricted contexts
    }
  }
}

export async function requestNotificationPermissionIfNeeded(): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {
      // Gracefully ignore denied/unsupported permission requests
    }
  }
}
