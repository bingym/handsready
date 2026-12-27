import { useMemo, useState } from 'react';
import { Modes } from '@/components/ui/ToolFields';
import { ConversionEditor } from '@/components/ConversionEditor';
import { convertCsv } from '@/lib/csv';

const directions = ['CSV → JSON', 'JSON → CSV'] as const;
const separators = { Auto: '', Comma: ',', Tab: '\t', Semicolon: ';', Pipe: '|' };
export function CsvJson() {
  const [mode, setMode] = useState<(typeof directions)[number]>(directions[0]);
  const [input, setInput] = useState('');
  const [header, setHeader] = useState(true);
  const [protect, setProtect] = useState(true);
  const [delimiter, setDelimiter] = useState('');
  const toJson = mode === directions[0];
  const result = useMemo(() => {
    if (!input.trim()) return {};
    try {
      return { data: convertCsv(input, toJson, delimiter, header, protect) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Conversion failed' };
    }
  }, [input, toJson, delimiter, header, protect]);
  const { data, error } = result;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">CSV ↔ JSON</h1>
      <Modes
        names={directions}
        value={mode}
        onChange={(next) => {
          if (next !== mode && data?.rows.length) setInput(data.output);
          setMode(next);
        }}
      />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label>
          Separator{' '}
          <select
            className="ml-1 rounded-md border bg-white p-2"
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value)}
          >
            {Object.entries(separators).map(([name, char]) => (
              <option key={name} value={char}>
                {!toJson && !char ? 'Default (comma)' : name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} />{' '}
          {toJson ? 'First row contains headers' : 'Include column headers'}
        </label>
        {toJson ? (
          <span className="text-slate-500">Paste from Excel or Sheets. All cells stay as text.</span>
        ) : (
          <label>
            <input type="checkbox" checked={protect} onChange={(e) => setProtect(e.target.checked)} /> Prefix
            possible spreadsheet formulas with an apostrophe
          </label>
        )}
      </div>
      <ConversionEditor
        key={mode}
        from={toJson ? 'CSV' : 'JSON'}
        to={toJson ? 'JSON' : delimiter === '\t' ? 'TSV' : 'CSV'}
        input={input}
        onInput={setInput}
        output={data?.output}
        error={error}
        example={
          toJson
            ? ['id', 'city', 'name'].join(delimiter || ',') +
              '\n' +
              ['001', 'Shanghai', 'Lee'].join(delimiter || ',')
            : '[\n  {"id":"001","city":"Shanghai","name":"Lee"}\n]'
        }
      />
      {data && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold">
            Preview · {data.rows.length} rows × {data.keys.length} columns
          </h2>
          {(data.rows.length > 50 || data.keys.length > 30) && (
            <p className="text-sm text-slate-500">
              Preview limited to 50 rows and 30 columns. Download includes all values.
            </p>
          )}
          <div className="max-h-80 overflow-auto rounded-lg border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-100">
                <tr>
                  {data.keys.slice(0, 30).map((key) => (
                    <th key={key} className="px-3 py-2 break-all">
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.slice(0, 50).map((row, i) => (
                  <tr key={i} className="border-t">
                    {row.slice(0, 30).map((v, j) => (
                      <td key={j} className="max-w-96 min-w-28 px-3 py-2 break-words whitespace-pre-wrap">
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
