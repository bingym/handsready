import CryptoJS from 'crypto-js';

self.onmessage = async ({ data }: { data: { file: File; algorithm: 'MD5' | 'SHA256' } }) => {
  try {
    const hash = CryptoJS.algo[data.algorithm].create();
    const chunk = 1024 * 1024;
    for (let offset = 0; offset < data.file.size; offset += chunk) {
      const buffer = await data.file.slice(offset, offset + chunk).arrayBuffer();
      hash.update(CryptoJS.lib.WordArray.create(buffer));
      self.postMessage({ progress: (offset + buffer.byteLength) / data.file.size });
    }
    self.postMessage({ digest: hash.finalize().toString() });
  } catch {
    self.postMessage({ error: 'Failed to read the file.' });
  }
};
