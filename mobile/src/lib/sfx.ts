import { useEffect, useRef } from "react";
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from "expo-audio";
import type { Sfx } from "@shared/sfx";
import bat from "../../assets/sounds/bat.wav";
import wicket from "../../assets/sounds/wicket.wav";

const SOURCES: Record<Sfx, number> = { bat, wicket };

/** Loads both clips once while sounds are on and frees them on unmount. The returned play() is safe to call any time. */
export function useSfx(on: boolean) {
  const players = useRef<Partial<Record<Sfx, AudioPlayer>>>({});
  useEffect(() => {
    if (!on) return;
    try {
      // Silent or vibrate ringer mutes these, and no audio focus is taken, so music keeps playing.
      void setAudioModeAsync({ playsInSilentMode: false, interruptionMode: "mixWithOthers", shouldPlayInBackground: false }).catch(() => {});
      players.current = { bat: createAudioPlayer(SOURCES.bat), wicket: createAudioPlayer(SOURCES.wicket) };
    } catch { players.current = {}; }
    return () => {
      for (const p of Object.values(players.current)) { try { p?.remove(); } catch { /* already released */ } }
      players.current = {};
    };
  }, [on]);
  return useRef((kind: Sfx) => {
    const p = players.current[kind];
    if (!p) return;
    try { void p.seekTo(0).catch(() => {}); p.play(); } catch { /* a missed sound is fine */ }
  }).current;
}
