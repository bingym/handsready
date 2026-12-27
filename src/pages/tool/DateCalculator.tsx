import { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CopyButton, ErrorText } from '@/components/ui/ToolFields';
import { calendarDay, interval, shiftDate } from '@/lib/dates';

const units = ['days', 'weeks', 'months', 'years'] as const;
function calculate<T>(fn: () => T) {
  try {
    return { value: fn() };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Invalid date' };
  }
}
export function DateCalculator() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [amount, setAmount] = useState('30');
  const [unit, setUnit] = useState<(typeof units)[number]>('days');
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const today = DateTime.local();
      setStart(today.toISODate()!);
      setEnd(today.plus({ days: 30 }).toISODate()!);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const span = start && end ? calculate(() => interval(start, end)) : undefined;
  const shifted = start ? calculate(() => shiftDate(start, amount, unit)) : undefined;
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <h1 className="text-3xl font-bold">Date Calculator</h1>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm font-medium">
          Start date
          <Input type="date" className="mt-2" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <Button onClick={() => setStart(DateTime.local().toISODate()!)}>Today</Button>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-5 rounded-xl border bg-white p-5 text-sm">
          <h2 className="text-base font-semibold">Between two dates</h2>
          <label className="block">
            End date
            <Input type="date" className="mt-2" value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
          <ErrorText message={span?.error} />
          {span?.value && (
            <>
              <div className="text-3xl font-semibold tabular-nums">{span.value.days} days</div>
              <div>
                {span.value.weeks} weeks and {span.value.remainder} days apart
              </div>
              <div>{span.value.weekdays} weekdays</div>
              <p className="text-slate-500">
                Weekdays count Monday to Friday after the earlier date through the later date. Holidays are
                included.
              </p>
            </>
          )}
        </section>
        <section className="space-y-5 rounded-xl border bg-white p-5 text-sm">
          <h2 className="text-base font-semibold">Add or subtract</h2>
          <div>
            <label htmlFor="offset">Offset from start date</label>
            <div className="mt-2 flex gap-2">
              <Input
                id="offset"
                aria-label="Offset"
                className="min-w-0"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <select
                aria-label="Unit"
                className="rounded-md border px-3"
                value={unit}
                onChange={(e) => setUnit(e.target.value as typeof unit)}
              >
                {units.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>
          <ErrorText message={shifted?.error} />
          {shifted?.value && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-3xl tabular-nums">{shifted.value}</strong>
                <CopyButton value={shifted.value} />
              </div>
              <div>{calendarDay(shifted.value).setLocale('en').weekdayLong}</div>
              <Button onClick={() => setEnd(shifted.value)}>Use as end date</Button>
            </>
          )}
          <p className="text-slate-500">
            Use negative values to subtract. Shorter months use their last available day.
          </p>
        </section>
      </div>
    </div>
  );
}
