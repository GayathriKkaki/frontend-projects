import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

// TypeScript doesn't include types for this browser feature yet.
type Recognition = {
  lang: string;
  continuous: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

function getRecognition() {
  const browser = window as unknown as Record<string, (new () => Recognition) | undefined>;
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

const neverChanges = () => () => {};

/** Turns speech into text with the browser's own service, where there is one. */
export function useLiveTranscript(onText: (text: string) => void) {
  const supported = useSyncExternalStore(neverChanges, () => Boolean(getRecognition()), () => false);
  const [failed, setFailed] = useState(false);
  const current = useRef<Recognition | null>(null);
  const listening = useRef(false);

  const stop = useCallback(() => {
    listening.current = false;
    // The last words can still arrive after this.
    current.current?.stop();
  }, []);

  const cancel = useCallback(() => {
    listening.current = false;
    current.current?.abort();
    current.current = null;
  }, []);

  useEffect(() => cancel, [cancel]);

  function start() {
    cancel();
    setFailed(false);
    const Recognizer = getRecognition();
    if (!Recognizer) return;

    const recognition = new Recognizer();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.onresult = ({ resultIndex, results }) => {
      if (current.current !== recognition) return;
      for (let i = resultIndex; i < results.length; i++) {
        if (results[i].isFinal) onText(results[i][0].transcript.trim());
      }
    };
    recognition.onerror = ({ error }) => {
      // A quiet moment isn't a failure.
      if (current.current !== recognition || error === "no-speech" || error === "aborted") return;
      listening.current = false;
      setFailed(true);
    };
    // Browsers end the session after a pause, so carry on while the reader is still recording.
    recognition.onend = () => {
      if (current.current === recognition && listening.current) recognition.start();
    };

    current.current = recognition;
    listening.current = true;
    try {
      recognition.start();
    } catch {
      listening.current = false;
      setFailed(true);
    }
  }

  return { supported, failed, start, stop, cancel };
}
