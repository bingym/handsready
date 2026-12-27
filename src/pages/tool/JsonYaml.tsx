import { useMemo, useState } from 'react';
import { Modes } from '@/components/ui/ToolFields';
import { ConversionEditor } from '@/components/ConversionEditor';
import { convertYaml } from '@/lib/yaml';

const directions = ['JSON → YAML', 'YAML → JSON'] as const;
export function JsonYaml() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<(typeof directions)[number]>(directions[0]);
  const toJson = mode === directions[1];
  const result = useMemo(() => {
    if (!input.trim()) return {};
    try {
      return { output: convertYaml(input, toJson) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Conversion failed' };
    }
  }, [input, toJson]);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">JSON ↔ YAML</h1>
      <Modes
        names={directions}
        value={mode}
        onChange={(next) => {
          if (next !== mode && result.output) setInput(result.output);
          setMode(next);
        }}
      />
      <ConversionEditor
        key={mode}
        from={toJson ? 'YAML' : 'JSON'}
        to={toJson ? 'JSON' : 'YAML'}
        input={input}
        onInput={setInput}
        {...result}
        example={
          toJson
            ? 'name: example\nports: [80, 443]\nenabled: true'
            : '{\n  "name": "example",\n  "ports": [80, 443],\n  "enabled": true\n}'
        }
      />
    </div>
  );
}
