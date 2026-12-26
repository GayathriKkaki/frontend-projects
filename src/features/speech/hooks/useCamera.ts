import { useCallback, useEffect, useRef, useState } from "react";

function explain(error: unknown) {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") return "Camera access is blocked. Allow it in your browser settings, then try again.";
  if (name === "NotFoundError") return "No camera was found. You can still record your voice.";
  return "The camera didn't start. Check that no other app is using it, then try again.";
}

/** Turns the camera on and off. The picture is for the page only and is never uploaded. */
export function useCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<MediaStream | null>(null);
  const mounted = useRef(false);

  const turnOff = useCallback(() => {
    current.current?.getTracks().forEach((track) => track.stop());
    current.current = null;
    setStream(null);
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      current.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function turnOn() {
    setError(null);
    if (!navigator.mediaDevices) {
      setError("This browser can't use the camera. Try a recent version of Chrome, Edge, Firefox or Safari.");
      return;
    }
    setStarting(true);
    try {
      const next = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, facingMode: "user" } });
      // The reader may have left while the permission prompt was open.
      if (!mounted.current) return next.getTracks().forEach((track) => track.stop());
      // For example, when the camera is unplugged.
      next.getVideoTracks()[0].onended = turnOff;
      current.current = next;
      setStream(next);
    } catch (cause) {
      setError(explain(cause));
    } finally {
      setStarting(false);
    }
  }

  return { stream, starting, error, turnOn, turnOff };
}
