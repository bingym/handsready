export type Match = {
  start: number;
  text: string;
  captures: (string | undefined)[];
  groups?: Record<string, string>;
};
export type MatchResult = { matches: Match[]; replacement: string };

self.onmessage = ({
  data,
}: {
  data: { pattern: string; flags: string; source: string; replacement: string };
}) => {
  try {
    const { pattern, flags, source, replacement } = data;
    const regex = new RegExp(pattern, flags);
    const matches: Match[] = [];
    const found = regex.global ? source.matchAll(regex) : [regex.exec(source)];
    let size = 0;
    for (const match of found) {
      if (!match) break;
      size += match.reduce((sum, s) => sum + (s?.length ?? 0) + 1, 0);
      if (matches.length >= 5000 || size > 1000000)
        throw new Error('Too many results. Narrow the pattern or shorten the input.');
      matches.push({ start: match.index!, text: match[0], captures: match.slice(1), groups: match.groups });
    }
    // $' and $` can repeat the entire source for each match.
    const contexts = replacement.match(/\$['`]/g)?.length ?? 0;
    const references = replacement.match(/\$[&0-9<]/g)?.length ?? 0;
    const limit = matches.length * (replacement.length + contexts * source.length) + references * size;
    if (limit > 8000000) throw new Error('Replacement may be too large. Shorten the input or replacement.');
    self.postMessage({ matches, replacement: source.replace(regex, replacement) });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Invalid pattern' });
  }
};
