type SearchFields = {
  names: (string | null | undefined)[];
  details?: (string | null | undefined)[];
};

function words(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "").match(/[\p{L}\p{N}]+/gu) ?? [];
}

// Adjacent letters swapped by mistake count as one edit.
function editDistance(query: string, word: string) {
  const rows = [Array.from({ length: word.length + 1 }, (_, index) => index)];
  for (let i = 1; i <= query.length; i++) {
    const row = [i];
    const previous = rows[i - 1];
    for (let j = 1; j <= word.length; j++) {
      row[j] = Math.min(row[j - 1] + 1, previous[j] + 1, previous[j - 1] + Number(query[i - 1] !== word[j - 1]));
      if (i > 1 && j > 1 && query[i - 1] === word[j - 2] && query[i - 2] === word[j - 1]) {
        row[j] = Math.min(row[j], rows[i - 2][j - 2] + 1);
      }
    }
    rows.push(row);
  }
  return rows[query.length][word.length];
}

function matchWord(term: string, names: string[], details: string[], literal: boolean) {
  if (names.includes(term)) return { term, edits: 0, score: 0 };
  if (term.length > 1 && names.some((word) => word.startsWith(term))) return { term, edits: 0, score: 1 };
  if (details.includes(term)) return { term, edits: 0, score: 2 };
  if (term.length > 1 && details.some((word) => word.startsWith(term))) return { term, edits: 0, score: 3 };
  if (literal || !/^\p{L}{3,}$/u.test(term) || term.length > 40) return null;

  const maxEdits = term.length >= 5 ? 2 : 1;
  let closest: { term: string; edits: number; score: number } | null = null;
  for (const word of names) {
    if (!/^\p{L}{3,}$/u.test(word)) continue;
    const fullEdits = Math.abs(word.length - term.length) <= maxEdits ? editDistance(term, word) : Infinity;
    const prefixEdits = term.length >= 4 && word.length > term.length + 1
      ? editDistance(term, word.slice(0, term.length + 1))
      : Infinity;
    const partial = prefixEdits === 1 && prefixEdits < fullEdits;
    const edits = partial ? prefixEdits : fullEdits;
    const score = edits * 4 + Number(partial);
    if (edits <= maxEdits && (!closest || score < closest.score)) {
      closest = { term: word, edits, score };
    }
  }
  return closest;
}

export function searchCatalog<T>(items: T[], query: string, fields: (item: T) => SearchFields, literal = false) {
  if (!query.trim()) return { products: items.slice() };
  const terms = words(query.slice(0, 200));
  if (!terms.length) return { products: [] };
  const phrase = terms.join(" ");

  const matches = items.flatMap((item) => {
    const { names, details = [] } = fields(item);
    const nameFields = names.map((name) => words(name ?? "").join(" "));
    const nameWords = [...new Set(nameFields.flatMap((name) => words(name)))];
    const detailWords = details.flatMap((detail) => words(detail ?? ""));
    const matches = terms.map((term) => matchWord(term, nameWords, detailWords, literal));
    if (matches.some((match) => match === null)) return [];

    const edits = matches.reduce((sum, match) => sum + (match?.edits ?? 0), 0);
    const exactNamePhrase = nameFields.some((name) => ` ${name} `.includes(` ${phrase} `));
    const score = matches.reduce((sum, match) => sum + (match?.score ?? 0), 0) - Number(exactNamePhrase);
    const correction = matches.map((match) => match?.term).join(" ");
    return [{ item, edits, score, correction }];
  }).sort((first, second) => first.edits - second.edits || first.score - second.score);

  const best = matches[0];
  return {
    products: matches.filter(({ edits }) => edits === best?.edits).map(({ item }) => item),
    correction: best?.edits ? { query: best.correction, automatic: best.edits === 1 } : undefined,
  };
}
