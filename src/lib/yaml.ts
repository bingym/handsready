import { parseDocument, stringify as yaml, visit, type ScalarTag } from 'yaml';
import { parse, isLosslessNumber, isNumber, LosslessNumber, stringify } from 'lossless-json';

// Write numeric tokens as plain YAML scalars without a JS Number round trip.
const numericScalar: ScalarTag = {
  tag: 'tag:yaml.org,2002:float',
  default: true,
  identify: isLosslessNumber,
  resolve: (value) => new LosslessNumber(value),
  stringify: (node) => String(node.value),
};

export function convertYaml(text: string, toJson: boolean) {
  if (!toJson) return yaml(parse(text), { lineWidth: 0, customTags: [numericScalar] });
  const doc = parseDocument(text, { intAsBigInt: true, stringKeys: true, resolveKnownTags: false });
  const issue = doc.errors[0] ?? doc.warnings[0];
  if (issue) throw issue;
  visit(doc, {
    Scalar(_, node) {
      if (typeof node.value !== 'number') return;
      if (node.source && isNumber(node.source)) node.value = new LosslessNumber(node.source);
      else if (!Number.isFinite(node.value)) throw new Error('JSON cannot represent infinity or NaN');
    },
  });
  try {
    return stringify(doc.toJS({ maxAliasCount: 50 }), null, 2)!;
  } catch (error) {
    if (error instanceof RangeError) throw new Error('JSON cannot represent circular or deeply nested YAML.');
    throw error;
  }
}
