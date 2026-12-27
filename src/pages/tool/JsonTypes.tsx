import { useState, useMemo } from 'react';
import { ConversionEditor } from '@/components/ConversionEditor';
import { Input } from '@/components/ui/Input';
import { Modes } from '@/components/ui/ToolFields';
import { generateTypes, type Language } from '@/lib/typeGenerator';

const example = JSON.stringify(
  {
    users: [
      { id: 1, name: 'Lee', active: true },
      { id: 2, name: null },
    ],
    page: 1,
  },
  null,
  2,
);
export function JsonTypes() {
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState<Language>('TypeScript');
  const [root, setRoot] = useState('Root');
  const result = useMemo(() => {
    if (!input.trim()) return {};
    try {
      return { output: generateTypes(input, language, root) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid sample' };
    }
  }, [input, language, root]);
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold">JSON to Types</h1>
      <div className="flex flex-wrap items-center gap-4">
        <Modes<Language> names={['TypeScript', 'Go', 'Java']} value={language} onChange={setLanguage} />
        <label className="flex items-center gap-2 text-sm">
          Root type
          <Input className="w-40 font-mono" value={root} onChange={(e) => setRoot(e.target.value)} />
        </label>
      </div>
      <p className="text-sm text-slate-600">
        Types are inferred from all sample rows.{' '}
        {language === 'Java'
          ? 'Java 17 records use Jackson annotations for renamed keys. Non-object roots use a value wrapper.'
          : language === 'Go'
            ? 'Go 1.18+ structs use pointers for nullable or missing fields.'
            : 'Missing fields are optional. JSON numbers map to number, including large IDs.'}
      </p>
      <ConversionEditor
        from="JSON"
        to={language}
        filename={root + '.' + { TypeScript: 'ts', Java: 'java', Go: 'go' }[language]}
        input={input}
        onInput={setInput}
        example={example}
        {...result}
      />
    </div>
  );
}
