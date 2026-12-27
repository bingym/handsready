import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/Button';
import { ErrorText, Output } from './ui/ToolFields';

export function QrCamera() {
  const [active, setActive] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const preview = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = preview.current;
    if (!active || !video) return;
    let closed = false;
    let stream: MediaStream | undefined;
    let timer: number;
    function stop() {
      closed = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
      if (video) video.srcObject = null;
    }
    function onVisibility() {
      if (document.hidden) {
        stop();
        setActive(false);
      }
    }
    function fail() {
      if (closed) return;
      stop();
      setError('Could not access the camera. Check permissions or use Read image.');
      setActive(false);
    }
    async function start(video: HTMLVideoElement) {
      try {
        const { default: decode } = await import('jsqr');
        if (closed) return;
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' } },
        });
        if (closed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        stream.getVideoTracks()[0].onended = fail;
        video.srcObject = stream;
        await video.play();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error();
        const scan = () => {
          if (closed) return;
          try {
            if (video.readyState >= 2 && video.videoWidth) {
              const scale = Math.min(1, 900 / Math.max(video.videoWidth, video.videoHeight));
              canvas.width = Math.round(video.videoWidth * scale);
              canvas.height = Math.round(video.videoHeight * scale);
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const result = decode(frame.data, frame.width, frame.height);
              if (result) {
                stop();
                setText(result.data);
                setActive(false);
                return;
              }
            }
            timer = window.setTimeout(scan, 220);
          } catch {
            fail();
          }
        };
        scan();
      } catch {
        fail();
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    start(video);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      stop();
    };
  }, [active]);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Frames stay on this device. Scanning stops after one code, when you switch tabs or when you leave
          this page.
        </p>
        <Button
          variant="primary"
          onClick={() => {
            setText('');
            setError('');
            setActive(!active);
          }}
        >
          {active ? 'Stop camera' : 'Start camera'}
        </Button>
        <video
          className="max-h-96 w-full rounded-xl bg-black"
          ref={preview}
          muted
          playsInline
          hidden={!active}
        />
        <ErrorText message={error} />
      </div>
      <Output title="Decoded content" value={text} />
    </div>
  );
}
