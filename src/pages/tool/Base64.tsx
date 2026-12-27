import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EditorInput, EditorPair, Output, Modes } from '@/components/ui/ToolFields';
import { useState, useMemo, useRef } from 'react';
import { toast } from '@/lib/toast';

type Mode = 'encode' | 'decode';

export const Base64 = () => {
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');
  const [fileBase64, setFileBase64] = useState<string | null>(null); // 存储上传文件的 Base64
  const [isDragging, setIsDragging] = useState(false);
  const dragCounterRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 实时编码/解码
  const conversionResult = useMemo(() => {
    // 如果是从文件上传的 Base64（编码模式），直接返回
    if (mode === 'encode' && fileBase64) {
      return { valid: true, result: fileBase64 };
    }

    if (!input.trim()) {
      return { valid: true, result: '' };
    }

    try {
      if (mode === 'encode') {
        // 编码：文本 → Base64
        const value = unescape(encodeURIComponent(input));
        const encoded = window.btoa(value);
        return { valid: true, result: encoded };
      } else {
        // 解码：Base64 → 文本
        try {
          const decoded = window.atob(input.trim());
          const value = escape(decoded);
          const result = decodeURIComponent(value);
          return { valid: true, result };
        } catch {
          return { valid: false, error: 'Invalid Base64 string' };
        }
      }
    } catch {
      return { valid: false, error: mode === 'encode' ? 'Encoding failed' : 'Decoding failed' };
    }
  }, [input, mode, fileBase64]);

  const displayResult = conversionResult.valid ? conversionResult.result : null;
  const displayError = conversionResult.valid ? null : conversionResult.error || 'Invalid input';

  // 当模式切换时，如果当前有输出结果，将其设为输入
  const handleModeChange = (newMode: Mode) => {
    if (displayResult && input && !fileBase64) {
      setInput(displayResult);
    }
    // 清除文件 Base64，因为模式切换了
    setFileBase64(null);
    setMode(newMode);
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // 移除 data:image/...;base64, 前缀，只保留 Base64 部分
      const base64Data = result.includes(',') ? result.split(',')[1] : result;

      if (mode === 'encode') {
        // 编码模式：文件上传后，Base64 直接显示在右侧输出区域
        // 左侧输入框可以显示文件名提示，或者留空
        setFileBase64(base64Data);
        setInput(''); // 清空输入框，因为文件内容不是文本
        toast.success(`File "${file.name}" loaded. Base64 encoded.`);
      } else {
        // 解码模式：Base64 数据作为输入，右侧显示解码结果
        setFileBase64(null); // 清除文件 Base64
        setInput(base64Data);
        toast.success(`File "${file.name}" loaded. Base64 value set as input.`);
      }
    };
    reader.onerror = () => {
      toast.error('File read failed');
    };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    // 重置文件输入，允许重复选择同一文件
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current += 1;
    if (e.dataTransfer?.types.includes('Files')) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      processFile(file);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Modes
          names={['Encode', 'Decode'] as const}
          value={mode === 'encode' ? 'Encode' : 'Decode'}
          onChange={(next) => handleModeChange(next === 'Encode' ? 'encode' : 'decode')}
        />
        <input ref={fileInputRef} type="file" hidden onChange={handleFileUpload} />
        <Button onClick={() => fileInputRef.current?.click()}>
          <Upload size={16} />
          Open file
        </Button>
      </div>
      <EditorPair
        result={
          <Output
            title={mode === 'encode' ? 'Base64 String' : 'Decoded Text'}
            value={displayResult ?? ''}
            rows={16}
          />
        }
      >
        <div
          className="relative"
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <EditorInput
            title={mode === 'encode' ? 'Input Text' : 'Base64 String'}
            value={input}
            clearable={!!input || !!fileBase64}
            onChange={(value) => {
              setInput(value);
              setFileBase64(null);
            }}
            error={displayError}
            placeholder={
              mode === 'encode'
                ? 'Enter text to encode or drop a file here'
                : 'Enter Base64 to decode or drop a file here'
            }
          />
          {isDragging && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-lg border-2 border-dashed bg-slate-100/95">
              Drop file here
            </div>
          )}
        </div>
      </EditorPair>
    </div>
  );
};
