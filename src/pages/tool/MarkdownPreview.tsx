import { useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';
import { Button } from '@/components/ui/Button';
import { EditorPair, EditorInput, PanelHeader, CopyButton } from '@/components/ui/ToolFields';
import { FileUp } from 'lucide-react';
import { toast } from '@/lib/toast';

const SAMPLE = `# Markdown Preview

Edit **Markdown** to see the live preview.

## Features
- GitHub Flavored Markdown (tables, task lists, strikethrough)
- Code blocks and inline \`code\`
- Links: [Hands Ready](https://example.com)

## Table

| Name | Description |
| ---- | ----------- |
| Left | Markdown input |
| Right | Rendered preview |

## Task List

- [x] Write markdown
- [ ] Review the preview

## Code

\`\`\`ts
const hello = 'world';
console.log(hello);
\`\`\`

> Tip: drag a \`.md\` file into the editor to open it.
`;

const components: Components = {
  h1: ({ children }) => <h2 className="text-2xl font-semibold mb-4 pb-2 border-b">{children}</h2>,
  input: ({ checked }) => <input type="checkbox" disabled checked={checked} aria-label="Task completed" />,
  h2: ({ children }) => (
    <h2 className="text-2xl font-semibold mt-6 mb-3 pb-2 border-b border-gray-200">{children}</h2>
  ),
  h3: ({ children }) => <h3 className="text-xl font-semibold mt-5 mb-2">{children}</h3>,
  h4: ({ children }) => <h4 className="text-lg font-semibold mt-4 mb-2">{children}</h4>,
  p: ({ children }) => <p className="mb-3 text-gray-800 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="mb-4 ml-5 space-y-1.5 list-disc">{children}</ul>,
  ol: ({ children }) => <ol className="mb-4 ml-5 space-y-1.5 list-decimal">{children}</ol>,
  li: ({ children, ...props }) => {
    const checked = (props as { checked?: boolean }).checked;
    if (typeof checked === 'boolean') {
      return (
        <li className="flex items-start gap-2 list-none -ml-5">
          <input type="checkbox" checked={checked} readOnly className="mt-1.5" />
          <span>{children}</span>
        </li>
      );
    }
    return <li>{children}</li>;
  },
  a: ({ href, children }) => (
    <a
      href={href}
      target={href?.startsWith('http') ? '_blank' : undefined}
      rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
      className="text-blue-600 hover:underline break-all"
    >
      {children}
    </a>
  ),
  code: ({ className, children }) => {
    const isBlock = className?.includes('language-');
    if (isBlock) {
      return <code className="text-sm font-mono">{children}</code>;
    }
    return (
      <code className="font-mono text-sm bg-gray-100 text-pink-600 px-1.5 py-0.5 rounded">{children}</code>
    );
  },
  pre: ({ children }) => (
    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto mb-4">
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-gray-300 pl-4 py-1 mb-4 text-gray-600 italic">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-gray-200 my-6" />,
  table: ({ children }) => (
    <div className="overflow-x-auto mb-4">
      <table className="min-w-full border border-gray-300 text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-gray-100">{children}</thead>,
  th: ({ children }) => (
    <th className="border border-gray-300 px-3 py-2 text-left font-semibold">{children}</th>
  ),
  td: ({ children }) => <td className="border border-gray-300 px-3 py-2">{children}</td>,
  img: ({ src, alt }) => <img src={src} alt={alt ?? ''} className="max-w-full rounded-lg my-4" />,
};

export const MarkdownPreview = () => {
  const [markdown, setMarkdown] = useState(SAMPLE);
  const [isDragging, setIsDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);

  const openFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setMarkdown(String(reader.result ?? ''));
      toast.success(`File "${file.name}" loaded`);
    };
    reader.onerror = () => toast.error('File read failed');
    reader.readAsText(file);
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
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0;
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
    const file = e.dataTransfer.files?.[0];
    if (file) openFile(file);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap gap-2">
        <input
          type="file"
          ref={picker}
          accept=".md,.markdown,.txt"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) openFile(file);
          }}
        />
        <Button onClick={() => picker.current?.click()}>
          <FileUp size={16} />
          Open file
        </Button>
        <Button onClick={() => setMarkdown(SAMPLE)}>Example</Button>
        <CopyButton value={markdown} />
      </div>
      <EditorPair
        jumpLabel="Preview"
        result={
          <div className="space-y-2">
            <PanelHeader>Preview</PanelHeader>
            <div className="h-[65svh] lg:h-[max(25rem,calc(100dvh-21rem))] overflow-auto rounded-lg border bg-white p-4">
              {markdown ? (
                <Markdown remarkPlugins={[remarkGfm]} components={components}>
                  {markdown}
                </Markdown>
              ) : (
                <p className="text-sm text-slate-500">Preview will appear here</p>
              )}
            </div>
          </div>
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
            editorClass="lg:h-[max(25rem,calc(100dvh-21rem))]"
            title="Markdown"
            rows={20}
            value={markdown}
            onChange={setMarkdown}
            placeholder="Type Markdown or drop a .md file here"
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
