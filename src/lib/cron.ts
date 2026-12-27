import { CronExpressionParser } from 'cron-parser/dist/CronExpressionParser.js';
import cronstrue from 'cronstrue';

export function previewCron(expression: string, zone: string, count: number, now: number) {
  const text = expression.trim().replace(/\s+/g, ' ');
  const fields = text.split(' ');
  if (fields.length !== 5 && fields.length !== 6)
    throw new Error('Enter five fields, or six with seconds first.');
  if (/(^|[^\w])H/i.test(text)) throw new Error('Randomized schedules are not supported.');
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: zone,
    dateStyle: 'short',
    timeStyle: 'medium',
  });
  const schedule = CronExpressionParser.parse(text, { tz: zone, currentDate: new Date(now) });
  const runs = Array.from({ length: count }, () => formatter.format(schedule.next().toDate()));
  function describe(parts: string[]) {
    return cronstrue.toString(parts.join(' '), { use24HourTimeFormat: true });
  }
  // A restricted weekday and day of month are alternatives in this dialect.
  const bothDays = !schedule.fields.dayOfWeek.isWildcard && !schedule.fields.dayOfMonth.isWildcard;
  const description = bothDays
    ? describe(fields.map((field, i) => (i === fields.length - 1 ? '*' : field))) +
      ' OR ' +
      describe(fields.map((field, i) => (i === fields.length - 3 ? '*' : field)))
    : describe(fields);
  return { description, runs };
}
