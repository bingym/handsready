import { useMemo, useState } from 'react';
import { ConversionEditor } from '@/components/ConversionEditor';
import { Modes } from '@/components/ui/ToolFields';
import { curlCode, type Client } from '@/lib/curl';

const example = [
  "curl 'https://example.com/api/items?limit=10'",
  "  -H 'Content-Type: application/json'",
  '  --data-raw \'{"name":"Example","active":true}\'',
].join(' ' + String.fromCharCode(92) + '\n');
export function CurlConverter() {
  const [input, setInput] = useState('');
  const [client, setClient] = useState<Client>('Fetch');
  const [hide, setHide] = useState(true);
  const result = useMemo(() => {
    if (!input.trim()) return {};
    try {
      return { output: curlCode(input, client, hide) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Cannot parse command' };
    }
  }, [input, client, hide]);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">cURL to Code</h1>
      <Modes<Client> names={['Fetch', 'Axios', 'Python', 'Go', 'Java']} value={client} onChange={setClient} />
      <div className="space-y-2 rounded-lg border bg-white p-4 text-sm">
        <label className="flex items-center gap-2 font-medium">
          <input type="checkbox" checked={hide} onChange={(e) => setHide(e.target.checked)} />
          Redact common credential headers
        </label>
        <p className="text-slate-600">
          Paste a Bash-style cURL command. No request is sent. Review URLs and bodies for secrets. Client
          defaults for redirects, cookies and restricted headers may differ.
        </p>
      </div>
      <ConversionEditor
        from="cURL"
        to={client}
        filename={
          {
            Fetch: 'request.mjs',
            Axios: 'request.mjs',
            Python: 'request.py',
            Go: 'main.go',
            Java: 'Example.java',
          }[client]
        }
        input={input}
        onInput={setInput}
        example={example}
        {...result}
      />
    </div>
  );
}
