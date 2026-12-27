import { type ReactNode, useId, useRef, useState, createContext, useContext } from 'react';
import { ArrowDown, Copy, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { toast } from '@/lib/toast';
import { Button } from './Button';
import { Textarea } from './Input';

export function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Could not copy. Check clipboard permissions.');
    }
  }
  return (
    <Button
      variant="outline"
      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs"
      disabled={!value}
      onClick={copy}
    >
      <Copy className="size-3.5" />
      {label}
    </Button>
  );
}

export function PanelHeader({ children }: { children: ReactNode }) {
  return <div className="flex min-h-10 flex-wrap items-center gap-2 text-sm font-medium">{children}</div>;
}

const JumpContext = createContext<ReactNode>(null);

export function EditorInput({
  title,
  value,
  onChange,
  rows = 16,
  placeholder,
  error,
  editorClass,
  clearable = !!value,
}: {
  title: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  error?: string | null;
  editorClass?: string;
  clearable?: boolean;
}) {
  const id = useId();
  const jump = useContext(JumpContext);
  return (
    <div className="min-w-0 space-y-2">
      <PanelHeader>
        <label className="mr-auto" htmlFor={id}>
          {title}
        </label>
        {jump}
        <Button disabled={!clearable} onClick={() => onChange('')}>
          Clear
        </Button>
      </PanelHeader>
      <Textarea
        id={id}
        rows={rows}
        className={`font-mono ${editorClass ?? ''}`}
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? id + '-error' : undefined}
        placeholder={placeholder}
      />
      {error && (
        <div id={id + '-error'}>
          <ErrorText message={error} />
        </div>
      )}
    </div>
  );
}

export function EditorPair({
  children,
  result,
  jumpLabel = 'Result',
}: {
  children: ReactNode;
  result: ReactNode;
  jumpLabel?: string;
}) {
  const target = useRef<HTMLDivElement>(null);
  const jump = (
    <button
      type="button"
      className="inline-flex items-center gap-1 rounded-md px-2 text-sm font-medium text-slate-600 hover:bg-slate-100 lg:hidden"
      onClick={() => {
        target.current?.focus({ preventScroll: true });
        target.current?.scrollIntoView({ block: 'start' });
      }}
    >
      {jumpLabel}
      <ArrowDown size={15} />
    </button>
  );
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
      <div className="min-w-0">
        <JumpContext value={jump}>{children}</JumpContext>
      </div>
      <div
        className="min-w-0 rounded-lg focus-visible:outline-2 focus-visible:outline-slate-500"
        ref={target}
        tabIndex={-1}
      >
        {result}
      </div>
    </div>
  );
}

export function Output({
  title,
  value,
  rows = 8,
  actions,
  placeholder,
}: {
  title: string;
  value: string;
  rows?: number;
  actions?: ReactNode;
  placeholder?: string;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <PanelHeader>
        <span className="mr-auto">{title}</span>
        <div className="flex items-center gap-2">
          {actions}
          <CopyButton value={value} />
        </div>
      </PanelHeader>
      <Textarea
        aria-label={title}
        readOnly
        value={value}
        rows={rows}
        placeholder={placeholder ?? 'Results will appear here'}
        className="font-mono"
      />
    </div>
  );
}

export function Modes<T extends string>({
  names,
  value,
  onChange,
}: {
  names: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border bg-slate-100 p-1">
      {names.map((name) => (
        <Button
          key={name}
          aria-pressed={name === value}
          className="grow border-0 bg-transparent px-1.5 text-[13px] sm:px-2.5 sm:text-sm text-slate-600 hover:bg-slate-200 aria-pressed:bg-white aria-pressed:text-slate-950 aria-pressed:shadow-sm sm:grow-0"
          onClick={() => {
            if (name !== value) onChange(name);
          }}
        >
          {name}
        </Button>
      ))}
    </div>
  );
}

export function MobileOptions({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="rounded-xl border bg-white text-sm">
      <button
        type="button"
        className="flex w-full items-center gap-2 px-3 text-left font-medium sm:hidden"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <SlidersHorizontal size={16} />
        {label}
        <ChevronDown size={16} className={open ? 'ml-auto rotate-180' : 'ml-auto'} />
      </button>
      <div id={id} className={`space-y-4 p-4 sm:block ${open ? 'border-t sm:border-0' : 'hidden'}`}>
        {children}
      </div>
    </div>
  );
}

export function ErrorText({ message }: { message?: string }) {
  return message ? (
    <p
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm break-words text-red-800"
    >
      {message}
    </p>
  ) : null;
}
