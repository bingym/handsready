import { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { CopyButton, ErrorText } from '@/components/ui/ToolFields';
import { previewCron } from '@/lib/cron';

const presets = {
  'Every 5 minutes': '*/5 * * * *',
  Midnight: '0 0 * * *',
  'Weekdays at 9': '0 9 * * 1-5',
  'Every 30 seconds': '*/30 * * * * *',
};
const zones = [
  'UTC',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Kolkata',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Los_Angeles',
  'Australia/Sydney',
];

export function CronParser() {
  const [expression, setExpression] = useState('*/5 * * * *');
  const [zone, setZone] = useState('Asia/Shanghai');
  const [count, setCount] = useState(5);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const seconds = expression.trim().split(/\s+/).length === 6;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow((previous) =>
        seconds || Math.floor(time / 60000) !== Math.floor(previous / 60000) ? time : previous,
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [expression]);
  const result = useMemo(() => {
    if (!now) return {};
    try {
      return { data: previewCron(expression, zone, count, now) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Invalid cron expression' };
    }
  }, [expression, zone, count, now]);
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <h1 className="text-3xl font-bold">Cron Parser</h1>
      <div className="flex flex-wrap gap-2">
        {Object.entries(presets).map(([label, value]) => (
          <Button
            key={label}
            onClick={() => setExpression(value)}
            variant={expression === value ? 'primary' : 'outline'}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border bg-white p-5 text-sm">
          <div className="flex items-center justify-between">
            <label htmlFor="cron">Cron expression</label>
            <CopyButton value={expression} />
          </div>
          <Input
            id="cron"
            maxLength={1024}
            className="font-mono text-lg"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
          />
          <p className="text-xs text-slate-500">[second] minute hour day-of-month month day-of-week</p>
          <label className="block">
            Time zone
            <Input className="mt-2" list="zones" value={zone} onChange={(e) => setZone(e.target.value)} />
            <datalist id="zones">
              {zones.map((z) => (
                <option key={z} value={z} />
              ))}
            </datalist>
          </label>
          <label className="flex items-center gap-2">
            Upcoming runs
            <select
              className="rounded-md border px-3 py-1.5"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            >
              {[5, 10, 20].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="space-y-3 rounded-xl border bg-white p-5">
          <ErrorText message={result.error} />
          <h2 className="font-semibold">{result.data?.description}</h2>
          <p className="text-sm break-all text-slate-500">{zone}</p>
          <ol className="divide-y">
            {result.data?.runs?.map((date, i) => (
              <li className="flex gap-6 py-2 font-mono text-sm" key={i}>
                <span className="text-slate-400">{i + 1}</span>
                {date}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
