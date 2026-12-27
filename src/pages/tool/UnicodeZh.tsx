import { EditorInput, EditorPair, Output, Modes } from '@/components/ui/ToolFields';
import { useState, useMemo } from 'react';

const modes = ['Unicode → Chinese', 'Chinese → Unicode'] as const;
type Mode = (typeof modes)[number];

const toUnicode = (s: string): string => {
  return escape(s).replace(/%/g, '\\').toLowerCase();
};

const toZh = (uni: string): string => {
  return unescape(uni.replace(/\\u/g, '%u'));
};

export const UnicodeZh = () => {
  const [mode, setMode] = useState<Mode>(modes[0]);
  const [input, setInput] = useState('');

  // 实时转换
  const conversionResult = useMemo(() => {
    if (!input.trim()) {
      return { valid: true, result: '' };
    }

    try {
      if (mode === modes[0]) {
        // Unicode → 中文
        const result = toZh(input.trim());
        return { valid: true, result };
      } else {
        // 中文 → Unicode
        const result = toUnicode(input.trim());
        return { valid: true, result };
      }
    } catch {
      return { valid: false, error: 'Conversion failed' };
    }
  }, [input, mode]);

  const displayResult = conversionResult.valid ? conversionResult.result : null;
  const displayError = conversionResult.valid ? null : conversionResult.error || 'Invalid input';

  // 当模式切换时，如果当前有输出结果，将其设为输入
  const handleModeChange = (newMode: Mode) => {
    if (displayResult && input) {
      setInput(displayResult);
    }
    setMode(newMode);
  };

  const decode = mode === modes[0];
  return (
    <div className="space-y-4 sm:space-y-5">
      <Modes names={modes} value={mode} onChange={handleModeChange} />
      <EditorPair
        result={
          <Output title={decode ? 'Chinese Text' : 'Unicode String'} value={displayResult ?? ''} rows={16} />
        }
      >
        <EditorInput
          title={decode ? 'Unicode String' : 'Chinese Text'}
          value={input}
          onChange={setInput}
          error={displayError}
          placeholder={decode ? 'Enter Unicode text (e.g. \\u4e2d\\u6587)' : 'Enter Chinese text'}
        />
      </EditorPair>
    </div>
  );
};
