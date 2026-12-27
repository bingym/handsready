import { useEffect, useMemo, useState } from 'react';
import { Textarea } from '@/components/ui/Input';
import { ErrorText, Output } from '@/components/ui/ToolFields';
import { inspectJwt } from '@/lib/jwt';

const names = { iat: 'Issued', nbf: 'Not before', exp: 'Expires' };

export function JwtDecoder() {
  const [input, setInput] = useState('');
  const [now, setNow] = useState(0);
  const result = useMemo(() => {
    try {
      return input.trim() ? inspectJwt(input) : undefined;
    } catch {
      return null;
    }
  }, [input]);
  useEffect(() => {
    if (!result?.times.length) return;
    const update = () => setNow(Date.now());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [result]);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">JWT Decoder</h1>
      <p className="text-sm text-slate-600">
        Decoded locally. Signature and claims are unverified. Do not use this preview to authorize access.
      </p>
      <Textarea
        aria-label="JWT"
        autoComplete="off"
        spellCheck={false}
        rows={5}
        className="font-mono"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste a JWT with or without the Bearer prefix"
      />
      {result === null && (
        <ErrorText message="Invalid JWT. Expected three dot-separated parts with a JSON header and payload." />
      )}
      {result && (
        <>
          {result.times.map(({ key, date }) => {
            const delta = Math.ceil((date.getTime() - now) / 1000);
            const status =
              !now || !Number.isFinite(delta)
                ? ''
                : key === 'exp'
                  ? delta <= 0
                    ? 'Expired'
                    : 'Expires in ' + delta.toLocaleString() + 's'
                  : key === 'nbf' && delta > 0
                    ? 'Not yet active'
                    : '';
            return (
              <div
                key={key}
                className="flex flex-wrap gap-x-6 gap-y-2 rounded-lg border bg-white p-4 text-sm tabular-nums"
              >
                <strong>
                  {names[key]} ({key})
                </strong>
                {isNaN(date.getTime()) ? (
                  'Invalid NumericDate'
                ) : (
                  <>
                    <span>Local · {date.toLocaleString()}</span>
                    <span>UTC · {date.toLocaleString('en-GB', { timeZone: 'UTC' })}</span>
                    <span>Beijing · {date.toLocaleString('en-GB', { timeZone: 'Asia/Shanghai' })}</span>
                    <strong>{status}</strong>
                  </>
                )}
              </div>
            );
          })}
          <div className="grid gap-5 lg:grid-cols-2">
            <Output title="Header" value={result.header} />
            <Output title="Payload" value={result.payload} />
          </div>
          {result.signature ? (
            <Output title="Signature · unverified" value={result.signature} rows={2} />
          ) : (
            <p>No signature supplied</p>
          )}
        </>
      )}
    </div>
  );
}
