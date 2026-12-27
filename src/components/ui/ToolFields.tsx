import { Copy } from 'lucide-react';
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

export function Output({ title, value, rows = 8 }: { title: string; value: string; rows?: number }) {
  return (
    <div className="min-w-0 space-y-2">
      <div className="flex items-center justify-between gap-2 text-sm font-medium">
        <span>{title}</span>
        <CopyButton value={value} />
      </div>
      <Textarea
        aria-label={title}
        readOnly
        value={value}
        rows={rows}
        placeholder="Results will appear here"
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
    <div className="flex flex-wrap gap-1.5">
      {names.map((name) => (
        <Button
          key={name}
          aria-pressed={name === value}
          variant={name === value ? 'primary' : 'outline'}
          onClick={() => onChange(name)}
        >
          {name}
        </Button>
      ))}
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
