import { useCallback, useEffect, useRef, useState } from "react";
import { detectPitch, getLevel, summariseVoice, type Frame, type Voice } from "../lib/voice";

export const MAX_SECONDS = 180;

export type Recording = { url: string; seconds: number; hasVideo: boolean; voice: Voice | null };
type Status = "idle" | "starting" | "recording";

function explain(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "Microphone access is blocked. Allow it in your browser settings, then try again.";
  if (name === "NotFoundError") return "No microphone was found. Connect one, then try again.";
  return "Recording didn't start. Check that no other app is using your microphone, then try again.";
}

type Callbacks = { onStart: () => void; onStop: (recording: Recording) => void };

/** Records the microphone, and the camera when start is given its picture. Attach meterRef to an element to show the live volume. */
export function useRecorder({ onStart, onStop }: Callbacks) {
  const [status, setStatus] = useState<Status>("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const mounted = useRef(false);

  const stop = useCallback(() => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }, []);

  // Turns the microphone off if the reader leaves the page while recording.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stop();
    };
  }, [stop]);

  async function start(camera: MediaStream | null) {
    setError(null);
    setSeconds(0);
    setStatus("starting");

    let stream: MediaStream | undefined;
    let audio: AudioContext | undefined;
    let frame = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    let sampler: ReturnType<typeof setInterval> | undefined;
    const release = () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      clearInterval(sampler);
      stream?.getTracks().forEach((track) => track.stop());
      void audio?.close();
      setStatus("idle");
    };

    try {
      if (!navigator.mediaDevices || !("MediaRecorder" in window)) {
        setError("This browser can't record audio. Try a recent version of Chrome, Edge, Firefox or Safari.");
        setStatus("idle");
        return;
      }
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // The reader may have left while the permission prompt was open.
      if (!mounted.current) return release();

      const video = camera?.getVideoTracks() ?? [];
      const recorder = new MediaRecorder(new MediaStream([...stream.getTracks(), ...video]));
      const chunks: Blob[] = [];
      const frames: Frame[] = [];
      let startedAt = 0;
      recorder.ondataavailable = ({ data }) => chunks.push(data);
      recorder.onstop = () => {
        const elapsed = (performance.now() - startedAt) / 1000;
        release();
        onStop({
          url: URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })),
          seconds: elapsed,
          hasVideo: video.length > 0,
          voice: summariseVoice(frames),
        });
      };

      audio = new AudioContext();
      const analyser = audio.createAnalyser();
      audio.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      // Drawn directly rather than through state, which would re-render 60 times a second.
      const drawLevel = () => {
        analyser.getFloatTimeDomainData(samples);
        if (meterRef.current) meterRef.current.style.transform = `scaleX(${Math.min(1, getLevel(samples) * 5)})`;
        frame = requestAnimationFrame(drawLevel);
      };

      recorder.start();
      startedAt = performance.now();
      recorderRef.current = recorder;
      drawLevel();
      const { sampleRate } = audio;
      sampler = setInterval(() => {
        analyser.getFloatTimeDomainData(samples);
        const at = (performance.now() - startedAt) / 1000;
        frames.push({ at, level: getLevel(samples), pitch: detectPitch(samples, sampleRate) });
      }, 100);
      timer = setInterval(() => {
        const elapsed = (performance.now() - startedAt) / 1000;
        setSeconds(elapsed);
        if (elapsed >= MAX_SECONDS) stop();
      }, 250);
      setStatus("recording");
      onStart();
    } catch (cause) {
      release();
      setError(explain(cause));
    }
  }

  return { status, seconds, error, meterRef, start, stop };
}
