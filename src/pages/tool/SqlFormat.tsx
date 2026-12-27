import { EditorInput, EditorPair, Output } from '@/components/ui/ToolFields';
import { useState, useMemo } from 'react';
import { format } from 'sql-formatter';

type SqlDialect =
  'sql' | 'mysql' | 'mariadb' | 'postgresql' | 'plsql' | 'n1ql' | 'db2' | 'redshift' | 'spark' | 'tsql';
type KeywordCase = 'upper' | 'lower' | 'preserve';

export const SqlFormat = () => {
  const [input, setInput] = useState('');
  const [dialect, setDialect] = useState<SqlDialect>('sql');
  const [keywordCase, setKeywordCase] = useState<KeywordCase>('upper');
  const [indentSize, setIndentSize] = useState(2);

  // 实时格式化
  const formatResult = useMemo(() => {
    if (!input.trim()) {
      return { valid: true };
    }

    try {
      const formatted = format(input.trim(), {
        language: dialect,
        keywordCase: keywordCase === 'preserve' ? undefined : keywordCase,
        tabWidth: indentSize,
        linesBetweenQueries: 2,
      });
      return { valid: true, formatted };
    } catch (err) {
      const error = err as Error;
      return { valid: false, error: error.message || 'SQL formatting failed' };
    }
  }, [input, dialect, keywordCase, indentSize]);

  const displayFormatted = formatResult.valid ? formatResult.formatted : null;
  const displayError = formatResult.valid ? null : formatResult.error || 'Invalid SQL';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Format Options */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <label htmlFor="dialect" className="text-sm font-medium text-gray-700">
            Dialect:
          </label>
          <select
            id="dialect"
            value={dialect}
            onChange={(e) => setDialect(e.target.value as SqlDialect)}
            className="rounded-lg border px-3 text-sm"
          >
            <option value="sql">Standard SQL</option>
            <option value="mysql">MySQL</option>
            <option value="mariadb">MariaDB</option>
            <option value="postgresql">PostgreSQL</option>
            <option value="plsql">PL/SQL</option>
            <option value="n1ql">N1QL</option>
            <option value="db2">DB2</option>
            <option value="redshift">Redshift</option>
            <option value="spark">Spark</option>
            <option value="tsql">T-SQL</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="keywordCase" className="text-sm font-medium text-gray-700">
            Keyword Case:
          </label>
          <select
            id="keywordCase"
            value={keywordCase}
            onChange={(e) => setKeywordCase(e.target.value as KeywordCase)}
            className="rounded-lg border px-3 text-sm"
          >
            <option value="upper">UPPER</option>
            <option value="lower">lower</option>
            <option value="preserve">Preserve</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="indentSize" className="text-sm font-medium text-gray-700">
            Indent:
          </label>
          <select
            id="indentSize"
            value={indentSize}
            onChange={(e) => setIndentSize(Number(e.target.value))}
            className="rounded-lg border px-3 text-sm"
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="8">8 spaces</option>
          </select>
        </div>
      </div>

      <EditorPair result={<Output title="Formatted SQL" value={displayFormatted ?? ''} rows={16} />}>
        <EditorInput
          title="SQL Input"
          value={input}
          onChange={setInput}
          error={displayError}
          placeholder="Paste your SQL here..."
        />
      </EditorPair>
    </div>
  );
};
