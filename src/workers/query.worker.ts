import { queryJson } from '../lib/query';
self.onmessage = ({ data }: { data: { input: string; path: string } }) => {
  try {
    self.postMessage({ result: queryJson(data.input, data.path) });
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : 'Invalid JSON or query' });
  }
};
