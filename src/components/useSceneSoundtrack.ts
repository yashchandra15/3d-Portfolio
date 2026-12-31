import { useCallback, useEffect, useRef, useState } from 'react';

// Cues refer to the original uploaded 30-second video, not the edited
// visual assets. The separate soundtrack preserves the original AAC audio.
export const soundCues = {
 temple: { start: 0, end: 6.64 },
 portal: { start: 6.64, end: 14.973333 },
 circus: { start: 14.973333, end: 18.65 },
 curtains: { start: 18.65, end: 21.716667 },
 workshop: { start: 21.716667, end: 30.02 },
} as const;
export type SoundScene = keyof typeof soundCues;
type FilmScene = 'portal' | 'curtains';
type Cue = { scene: SoundScene; film?: HTMLVideoElement };
const volume = .72;
const driftTolerance = .28;

export function useSceneSoundtrack(initialScene: SoundScene) {
 const audioRef = useRef<HTMLAudioElement>(null);
 const cue = useRef<Cue>({ scene: initialScene });
 const enabledRef = useRef(false);
 const pendingPlay = useRef<Promise<void> | null>(null);
 const fadeAt = useRef(0);
 const [enabled, setEnabled] = useState(false);
 const [unavailable, setUnavailable] = useState(false);

 const play = useCallback((audio: HTMLAudioElement) => {
  if (!enabledRef.current || !audio.paused || pendingPlay.current) return;
  const attempt = audio.play();
  if (!attempt) return;
  pendingPlay.current = attempt;
  attempt.catch(error => {
   // Pausing or seeking during a scene handoff may cancel a pending play.
   if (error?.name === 'AbortError' || !enabledRef.current) return;
   enabledRef.current = false;
   audio.pause();
   setEnabled(false);
   setUnavailable(true);
  }).finally(() => {
   if (pendingPlay.current === attempt) pendingPlay.current = null;
  });
 }, []);

 const synchronize = useCallback((force = false, userGesture = false) => {
  const audio = audioRef.current;
  if (!audio) return;
  const { scene, film } = cue.current;
  const { start, end } = soundCues[scene];
  const desired = film ? Math.min(end - .035, start + Math.max(0, film.currentTime)) : start;
  const current = audio.currentTime;
  const outside = current < start - .035 || current >= end - .06;
  const seek = film ? (force || Math.abs(current - desired) > driftTolerance) : (force || outside);
  if (seek && !audio.seeking) {
   if (Math.abs(current - desired) > .055) {
    // A short fade after a jump or loop boundary suppresses sharp edges.
    fadeAt.current = performance.now();
    try { audio.volume = .04; audio.currentTime = desired; } catch { /* metadata event retries */ }
   }
  }
  if (!enabledRef.current) { audio.pause(); return; }
  // A visual stall stops its music clock too. Resume at the decoded frame.
  const stalled = film && (film.paused || film.ended || film.seeking || film.readyState < HTMLMediaElement.HAVE_FUTURE_DATA);
  if (stalled && !userGesture) { audio.pause(); return; }
  const fadeIn = Math.min(1, Math.max(.05, (performance.now() - fadeAt.current) / 160));
  const fadeOut = film ? 1 : Math.min(1, Math.max(.05, (end - audio.currentTime) / .16));
  audio.volume = volume * fadeIn * fadeOut;
  play(audio);
 }, [play]);

 const setScene = useCallback((scene: SoundScene) => {
  if (cue.current.scene === scene && !cue.current.film) return;
  cue.current = {scene};
  synchronize(true);
 }, [synchronize]);

 const followFilm = useCallback((scene: FilmScene, film: HTMLVideoElement) => {
  if (cue.current.scene === scene && cue.current.film === film) {
   synchronize();
   return;
  }
  cue.current = {scene, film};
  synchronize(true);
 }, [synchronize]);

 const fallback = useCallback((scene: FilmScene) => {
  // Reduced-motion and failed-decoder stills play a normal-speed excerpt.
  // The following scene resets the source clock; no time-stretched audio.
  setScene(scene);
 }, [setScene]);

 const toggle = useCallback(() => {
  const audio = audioRef.current;
  if (!audio) return;
  if (enabledRef.current) {
   enabledRef.current = false;
   audio.pause();
   audio.volume = 0;
   setEnabled(false);
   return;
  }
  setUnavailable(false);
  enabledRef.current = true;
  setEnabled(true);
  fadeAt.current = performance.now();
  // Directly inside the click/keyboard gesture, satisfying autoplay policy.
  synchronize(false, true);
 }, [synchronize]);

 useEffect(() => {
  if (!enabled) return;
  const timer = window.setInterval(() => synchronize(), 90);
  return () => clearInterval(timer);
 }, [enabled, synchronize]);

 useEffect(() => {
  const audio = audioRef.current;
  if (!audio) return;
  const metadata = () => synchronize();
  const failed = () => {
   if (!enabledRef.current) return;
   enabledRef.current = false;
   setEnabled(false);
   setUnavailable(true);
   audio.pause();
  };
  audio.addEventListener('loadedmetadata', metadata);
  audio.addEventListener('error', failed);
  return () => {
   audio.removeEventListener('loadedmetadata', metadata);
   audio.removeEventListener('error', failed);
   audio.pause();
  };
 }, [synchronize]);

 return {audioRef, enabled, unavailable, toggle, setScene, followFilm, fallback};
}
export type SceneSoundtrack = ReturnType<typeof useSceneSoundtrack>;
