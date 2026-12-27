import { useMemo, useState } from 'react';
import CryptoJS from 'crypto-js';
import { FileChecksum } from './FileChecksum';
import { Input } from './ui/Input';
import { Modes, Output, EditorPair, EditorInput } from './ui/ToolFields';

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
    <div className="space-y-4 sm:space-y-5">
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
          <EditorPair result={<Output title={algorithm + ' Hash'} value={hash ?? ''} rows={4} />}>
            <EditorInput
              title="Input Text"
              value={input}
              onChange={setInput}
              rows={10}
              placeholder="Enter text to hash..."
              error={hash === null ? 'Unable to encode input as UTF-8.' : undefined}
            />
          </EditorPair>
        </>
      )}
    </div>
  );
}
