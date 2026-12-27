import { logFilter, readLines, pageSize, levelOf, type LogFilter } from '../lib/logs';
const lines: string[] = [];
const matches: number[] = [];
function sendPage(page: number) {
  const rows = matches.slice(page * pageSize, (page + 1) * pageSize).map((i) => ({
    number: i + 1,
    text: lines[i],
    level: levelOf(lines[i]),
    context: lines.slice(Math.max(0, i - 2), i + 3).join('\n'),
  }));
  self.postMessage({ total: lines.length, count: matches.length, page, rows });
}
self.onmessage = async ({
  data,
}: {
  data: { source?: Blob; filter: LogFilter; page?: number; download?: boolean };
}) => {
  try {
    if (data.source) {
      const match = logFilter(data.filter);
      await readLines(data.source, (line) => {
        if (match(line)) matches.push(lines.length);
        lines.push(line);
      });
      sendPage(0);
    } else if (data.download) {
      const chunks: string[] = [];
      for (let start = 0; start < matches.length; start += 10000) {
        chunks.push(
          matches
            .slice(start, start + 10000)
            .map((i) => lines[i])
            .join('\n') + '\n',
        );
      }
      self.postMessage({ blob: new Blob(chunks, { type: 'text/plain;charset=utf-8' }) });
    } else sendPage(data.page ?? 0);
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : 'Cannot load file' });
  }
};
