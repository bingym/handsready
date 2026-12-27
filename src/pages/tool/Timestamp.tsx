import { useEffect, useMemo, useState } from 'react';
import { DateTime } from 'luxon';
import { Input, Textarea } from '@/components/ui/Input';
import { Output, Modes } from '@/components/ui/ToolFields';
import { batchTimes, dateToEpoch, scales, timestampText, type Unit } from '@/lib/timestamp';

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
const modes = ['Single', 'Batch timestamps', 'Batch dates'] as const;

function CurrentTime() {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="grid gap-4 rounded-xl border bg-white p-5 sm:grid-cols-3">
      {Object.entries({
        'Current local time': now ? DateTime.fromMillis(now).toFormat('yyyy-MM-dd HH:mm:ss') : '--:--:--',
        Seconds: now ? Math.floor(now / 1000) : '—',
        Milliseconds: now ?? '—',
      }).map(([name, value]) => (
        <div key={name}>
          <div className="text-sm text-slate-500">{name}</div>
          <div className="mt-1 font-mono text-lg font-semibold break-words">{value}</div>
        </div>
      ))}
    </div>
  );
}

export function Timestamp() {
  const [mode, setMode] = useState<(typeof modes)[number]>('Single');
  const [zone, setZone] = useState('local');
  const [unit, setUnit] = useState<Unit>('Auto');
  const [stamp, setStamp] = useState('');
  const [date, setDate] = useState('');
  const [batch, setBatch] = useState('');
  const [batchDates, setBatchDates] = useState('');
  const reverse = mode === 'Batch dates';
  const text = reverse ? batchDates : batch;
  const output = useMemo(
    () => (mode === 'Single' ? '' : batchTimes(text, unit, zone, reverse)),
    [mode, text, unit, zone, reverse],
  );
  const times = useMemo(() => {
    if (!stamp.trim()) return '';
    try {
      return [...new Set([zone, 'UTC', 'Asia/Shanghai', 'America/New_York'])]
        .map((z) => z + '\n' + timestampText(stamp, unit, z))
        .join('\n\n');
    } catch (e) {
      return e instanceof Error ? e.message : 'Invalid timestamp';
    }
  }, [stamp, unit, zone]);
  const epoch = useMemo(() => {
    if (!date.trim()) return '';
    try {
      const ms = dateToEpoch(date, zone);
      return (
        'Seconds\n' +
        Math.floor(ms / 1000) +
        '\n\nMilliseconds\n' +
        ms +
        '\n\nUTC\n' +
        new Date(ms).toISOString()
      );
    } catch (e) {
      return e instanceof Error ? e.message : 'Invalid date';
    }
  }, [date, zone]);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">Timestamp Converter</h1>
      <CurrentTime />
      <Modes names={modes} value={mode} onChange={setMode} />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex flex-wrap items-center gap-2">
          Time zone
          <Input list="timezones" value={zone} onChange={(e) => setZone(e.target.value)} className="w-56" />
        </label>
        <datalist id="timezones">
          {['local', ...zones].map((z) => (
            <option key={z}>{z}</option>
          ))}
        </datalist>
        {!reverse && (
          <label>
            Timestamp unit{' '}
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as Unit)}
              className="ml-1 h-10 rounded-md border bg-white px-2"
            >
              {['Auto', ...Object.keys(scales)].map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className="text-sm text-slate-500">
        {reverse
          ? 'Dates use the selected zone unless an offset is included. Output precision is milliseconds.'
          : 'Auto uses the digit count (up to 10, 13, 16 or 19). Choose a unit for dates near 1970.'}
      </p>
      {mode === 'Single' ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Timestamp → Time
              <Input
                className="mt-2 font-mono"
                placeholder="1704067200000"
                value={stamp}
                onChange={(e) => setStamp(e.target.value)}
              />
            </label>
            <Output title="Converted time" value={times} rows={11} />
          </div>
          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Time → Timestamp
              <Input
                className="mt-2 font-mono"
                placeholder="2024-01-01 12:00:00"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <Output title="Converted timestamps" value={epoch} rows={11} />
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <label className="block text-sm font-medium">
            <span className="flex h-7 items-center">{reverse ? 'Dates' : 'Timestamps'} · one per line</span>
            <Textarea
              className="mt-2 font-mono"
              rows={16}
              value={text}
              onChange={(e) => (reverse ? setBatchDates : setBatch)(e.target.value)}
              placeholder={reverse ? '2024-01-01 00:00:00' : '1704067200000'}
            />
          </label>
          <Output title={reverse ? 'Milliseconds' : 'Dates and times'} value={output} rows={16} />
        </div>
      )}
    </div>
  );
}
