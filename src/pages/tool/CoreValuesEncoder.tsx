import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EditorInput, EditorPair, Output, Modes } from '@/components/ui/ToolFields';
import { useState, useMemo, useCallback } from 'react';

type Mode = 'encode' | 'decode';

const VALUES = '富强民主文明和谐自由平等公正法治爱国敬业诚信友善';

function str2utf8(str: string): string {
  const notEncoded = /[A-Za-z0-9\-_.!~*'()]/g;
  const str1 = str.replace(notEncoded, (c) => c.codePointAt(0)!.toString(16));
  const str2 = encodeURIComponent(str1);
  return str2.replace(/%/g, '').toUpperCase();
}

function utf82str(utfs: string): string {
  if (utfs.length % 2 !== 0) throw new Error('Invalid hex');
  const parts: string[] = [];
  for (let i = 0; i < utfs.length; i++) {
    if (i % 2 === 0) parts.push('%');
    parts.push(utfs[i]);
  }
  return decodeURIComponent(parts.join(''));
}

function hex2duo(hexs: string): number[] {
  const duo: number[] = [];
  for (const c of hexs) {
    const n = parseInt(c, 16);
    if (n < 10) {
      duo.push(n);
    } else {
      if (Math.random() >= 0.5) {
        duo.push(10);
        duo.push(n - 10);
      } else {
        duo.push(11);
        duo.push(n - 6);
      }
    }
  }
  return duo;
}

function duo2hex(duo: number[]): string {
  const hex: number[] = [];
  let i = 0;
  while (i < duo.length) {
    if (duo[i] < 10) {
      hex.push(duo[i]);
    } else if (duo[i] === 10) {
      i++;
      hex.push(duo[i] + 10);
    } else {
      i++;
      hex.push(duo[i] + 6);
    }
    i++;
  }
  return hex.map((v) => v.toString(16).toUpperCase()).join('');
}

function encode(str: string): string {
  const duo = hex2duo(str2utf8(str));
  return duo.map((d) => VALUES[2 * d] + VALUES[2 * d + 1]).join('');
}

function decode(encoded: string): string {
  const duo: number[] = [];
  for (const c of encoded) {
    const i = VALUES.indexOf(c);
    if (i === -1 || i & 1) continue;
    duo.push(i >> 1);
  }
  const hexs = duo2hex(duo);
  if (hexs.length % 2 !== 0) throw new Error('Invalid');
  return utf82str(hexs);
}

export const CoreValuesEncoder = () => {
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');
  const [encodeKey, setEncodeKey] = useState(0);

  const reEncode = useCallback(() => setEncodeKey((k) => k + 1), []);

  const result = useMemo<{ ok: true; text: string } | { ok: false; error: string }>(() => {
    void encodeKey;
    if (!input.trim()) return { ok: true, text: '' };
    try {
      const text = mode === 'encode' ? encode(input) : decode(input);
      return { ok: true, text };
    } catch {
      return { ok: false, error: mode === 'encode' ? '编码失败' : '解码失败，请检查输入是否正确' };
    }
  }, [input, mode, encodeKey]);

  const displayResult = result.ok ? result.text : null;
  const displayError = result.ok ? null : result.error;

  const handleModeChange = (newMode: Mode) => {
    if (displayResult && input) setInput(displayResult);
    setMode(newMode);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Modes
          names={['编码', '解码'] as const}
          value={mode === 'encode' ? '编码' : '解码'}
          onChange={(next) => handleModeChange(next === '编码' ? 'encode' : 'decode')}
        />
        {mode === 'encode' && input.trim() && (
          <Button onClick={reEncode}>
            <RefreshCw size={15} />
            重新编码
          </Button>
        )}
      </div>
      <EditorPair
        result={
          <Output
            title={mode === 'encode' ? '核心价值观文本' : '解码结果'}
            value={displayResult ?? ''}
            rows={16}
          />
        }
      >
        <EditorInput
          title={mode === 'encode' ? '输入文本' : '核心价值观文本'}
          value={input}
          onChange={setInput}
          error={displayError}
          placeholder={mode === 'encode' ? '输入要编码的文本...' : '输入要解码的核心价值观文本...'}
        />
      </EditorPair>
    </div>
  );
};
