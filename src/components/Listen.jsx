import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Volume2, Square } from "lucide-react";

const Playback = createContext(null);

export function SpeechProvider({ children, lessonId }) {
  const current = useRef(null);
  const [active, setActive] = useState(null);
  const [error, setError] = useState(null);
  const files = useRef(null);
  function stop() {
    const job = current.current;
    current.current = null;
    job?.cancel?.();
    setActive(null);
    setError(null);
  }
  useEffect(
    () => () => {
      current.current?.cancel?.();
      current.current = null;
    },
    [],
  );
  function toggle(id, text) {
    stop();
    if (active === id) return;
    const job = {};
    current.current = job;
    setActive(id);
    function finish(failed = false) {
      if (current.current !== job) return;
      current.current = null;
      setActive(null);
      if (failed) setError(id);
    }
    async function fallback() {
      if (current.current !== job) return;
      try {
        const base = import.meta.env.BASE_URL + "speech/";
        files.current ??= fetch(base + lessonId + ".json").then((res) =>
          res.json(),
        );
        const file = (await files.current)[text];
        if (current.current !== job) return;
        if (!file) return finish(true);
        const audio = new Audio(base + file);
        job.cancel = () => audio.pause();
        audio.onended = () => finish();
        audio.onerror = () => finish(true);
        await audio.play();
      } catch {
        files.current = null;
        finish(true);
      }
    }
    try {
      const speech = window.speechSynthesis;
      const voices = speech?.getVoices().filter((v) => /^en\b/i.test(v.lang));
      if (!voices?.length || !window.SpeechSynthesisUtterance)
        return fallback();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voices.find((v) => v.lang === "en-GB") || voices[0];
      utterance.lang = utterance.voice.lang;
      utterance.rate = 0.9;
      job.cancel = () => speech.cancel();
      utterance.onend = () => finish();
      utterance.onerror = fallback;
      speech.speak(utterance);
    } catch {
      fallback();
    }
  }
  return (
    <Playback.Provider value={{ active, toggle, error, stop }}>
      {children}
    </Playback.Provider>
  );
}

export function useStopAudio() {
  return useContext(Playback).stop;
}

export function Listen({ text }) {
  const { active, toggle, error } = useContext(Playback);
  const ref = useRef(null);
  const playing = active === ref;
  return (
    <>
      <button
        ref={ref}
        className="listen"
        aria-label={(playing ? "Stop: " : "Listen: ") + text}
        title={playing ? "Stop" : "Listen"}
        onClick={() => toggle(ref, text)}
      >
        {playing ? <Square size={14} /> : <Volume2 size={17} />}
      </button>
      {error === ref && (
        <small className="audio-error" role="status">
          English audio is unavailable. Check your device’s speech settings or
          try another browser.
        </small>
      )}
    </>
  );
}
