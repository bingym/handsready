import { maskData } from '../lib/mask';
self.onmessage = ({ data }) => {
  try {
    self.postMessage(maskData(data.input, data.options));
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : 'Could not mask data' });
  }
};
