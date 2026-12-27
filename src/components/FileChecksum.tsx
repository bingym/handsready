import { useEffect, useRef, useState } from 'react';
import { FileDrop } from './ui/FileDrop';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { ErrorText, Output } from './ui/ToolFields';

export function FileChecksum({ algorithm }: { algorithm: 'MD5' | 'SHA256' }) {
  const worker = useRef<Worker | null>(null);
  const [expected, setExpected] = useState('');
  const [name, setName] = useState('');
  const [digest, setDigest] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => () => worker.current?.terminate(), []);
  function cancel() {
    worker.current?.terminate();
    worker.current = null;
    setName('');
    setDigest('');
    setError('');
    setProgress(0);
  }
  function read(file: File) {
    cancel();
    setName(file.name);
    const job = new Worker(new URL('../workers/checksum.worker.ts', import.meta.url), { type: 'module' });
    worker.current = job;
    function fail(message: string) {
      if (worker.current !== job) return;
      cancel();
      setError(message);
    }
    job.onerror = () => fail('Checksum worker failed to start.');
    job.onmessage = ({ data }) => {
      if (worker.current !== job) return;
      if (data.error) fail(data.error);
      else if (data.digest) {
        setDigest(data.digest);
        job.terminate();
        worker.current = null;
      } else setProgress(data.progress);
    };
    job.postMessage({ algorithm, file });
  }
  const matches = expected.trim().toLowerCase() === digest;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <FileDrop onFile={read} />
        {name && (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="break-all">{name}</span>
            <Button onClick={cancel}>{digest ? 'Clear' : 'Cancel'}</Button>
          </div>
        )}
        {name && !digest && (
          <progress aria-label="Hash progress" value={progress} max={1} className="w-full" />
        )}
        <ErrorText message={error} />
      </div>
      <div className="space-y-3">
        <Output title={algorithm + ' checksum'} value={digest} rows={3} />
        <Input
          aria-label="Expected checksum"
          className="font-mono"
          placeholder="Paste expected checksum to compare"
          value={expected}
          onChange={(e) => setExpected(e.target.value)}
        />
        {digest && expected.trim() && (
          <p role="status" className={matches ? 'text-green-700' : 'text-red-700'}>
            {matches ? 'Checksum matches' : 'Checksum does not match'}
          </p>
        )}
      </div>
    </div>
  );
}
