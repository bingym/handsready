import { useMemo, useState } from 'react';
import CryptoJS from 'crypto-js';
import { FileChecksum } from './FileChecksum';
import { Input, Textarea } from './ui/Input';
import { ErrorText, Modes, Output } from './ui/ToolFields';

export function HashTool({ algorithm }: { algorithm: 'MD5' | 'SHA256' }) {
  const [mode, setMode] = useState<'Text' | 'File'>('Text');
  const [input, setInput] = useState('');
  const [key, setKey] = useState('');
  const [uppercase, setUppercase] = useState(false);
  const hash = useMemo(() => {
    if (!input) return '';
    try {
      const hmac = algorithm === 'MD5' ? CryptoJS.HmacMD5 : CryptoJS.HmacSHA256;
      const digest = (key ? hmac(input, key) : CryptoJS[algorithm](input)).toString();
      return uppercase ? digest.toUpperCase() : digest;
    } catch {
      return null;
    }
  }, [algorithm, input, key, uppercase]);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">{algorithm} Hash</h1>
      <Modes<'Text' | 'File'> names={['Text', 'File']} value={mode} onChange={setMode} />
      {mode === 'File' ? (
        <FileChecksum algorithm={algorithm} />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="flex flex-wrap items-center gap-2">
              HMAC Key
              <Input
                className="w-64 max-w-full font-mono"
                autoComplete="off"
                spellCheck={false}
                placeholder={'Optional HMAC-' + algorithm + ' key'}
                value={key}
                onChange={(e) => setKey(e.target.value)}
              />
            </label>
            <label className="flex items-center gap-2">
              Case
              <select
                className="h-10 rounded-md border bg-white px-3"
                value={uppercase ? 'upper' : 'lower'}
                onChange={(e) => setUppercase(e.target.value === 'upper')}
              >
                <option value="lower">lowercase</option>
                <option value="upper">UPPERCASE</option>
              </select>
            </label>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <label className="space-y-2 text-sm font-medium">
              <span className="flex h-7 items-center">Input Text</span>
              <Textarea
                rows={20}
                className="font-mono"
                placeholder="Enter text to hash..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              {hash === null && <ErrorText message="Unable to encode input as UTF-8." />}
            </label>
            <Output title={algorithm + ' Hash'} value={hash ?? ''} rows={20} />
          </div>
        </>
      )}
    </div>
  );
}
