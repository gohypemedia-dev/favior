type SearchFields = {
  names: [displayName: string, ...keywords: (string | null | undefined)[]];
  details?: (string | null | undefined)[];
};

type SearchResult<T> = {
  products: T[];
  correction?: { query: string; automatic: boolean };
  partialMatch?: boolean;
};

export function getStorefrontSearchFields(item: {
  name: string;
  slug?: string;
  category?: string;
  colorName?: string;
  desc?: string;
  badge?: string;
}): SearchFields {
  return {
    names: [item.name, item.slug, item.category, item.colorName === "Standard" ? undefined : item.colorName],
    details: [item.desc, item.badge],
  };
}

export type ProductSuggestions = {
  products: { id: string; slug: string; name: string; image: string; price: string }[];
  correction?: SearchResult<unknown>["correction"];
  partialMatch?: boolean;
};

const commonWords = new Set(["and", "for", "the", "with"]);
const hindiFillerWords = new Set([
  "ka", "ki", "ke", "wala", "wali", "wale", "chahiye", "dikhao", "mujhe",
  "का", "की", "के", "वाला", "वाली", "वाले", "चाहिए", "दिखाओ", "मुझे",
]);

const searchAliases = new Map<string, string>(Object.entries({
  towel: ["tol", "taw", "twl", "twol", "toliya", "tauliya", "tauliyaa", "toliyaa", "towelia", "gamcha", "gamchha", "rumal", "rumaal", "तौलिया", "तोलिया", "टॉवल", "टावल", "तौलिए", "गमछा", "रुमाल", "रूमाल"],
  bag: ["बैग", "बेग", "bagpack", "backpack", "बैगपैक", "jhola", "झोला", "थैला", "thaila"],
  duffle: ["duffel", "डफल", "डफ्ल", "डफ़ल"],
  shaker: ["shk", "botal", "botel", "bottal", "बोतल", "बॉटल", "shekar", "sheker", "शेकर", "शैकर"],
  gym: ["jim", "जिम"],
  kit: ["combo", "किट", "कॉम्बो", "कौम्बो"],
  wrist: ["kalai", "कलाई", "रिस्ट"],
  wrap: ["patti", "पट्टी", "रैप"],
  strap: ["स्ट्रैप", "स्ट्रेप"],
}).flatMap(([keyword, aliases]) => aliases.map((alias) => [alias.normalize("NFKC"), keyword] as const)));

function words(value: string) {
  return value.normalize("NFKD").toLowerCase()
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFKC")
    .match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) ?? [];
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

function soundKey(word: string) {
  if (!/^[a-z]{4,24}$/.test(word)) return "";

  const key = word.replace(/ph/g, "f")
    .replace(/c(?=[eiy])/g, "s")
    .replace(/[cq]/g, "k")
    .replace(/(?!^)h/g, "")
    .replace(/[aeiou]/g, "")
    .replace(/(.)\1+/g, "$1");
  return key.length >= 3 ? key : "";
}

function resolveAlias(term: string) {
  const exact = searchAliases.get(term);
  if (exact) return exact;
  if (term.length < 4 || term.length > 16 || !/^\p{L}[\p{L}\p{M}]+$/u.test(term)) return term;

  const matches = new Set<string>();
  const soundMatches = new Set<string>();
  const key = soundKey(term);
  for (const [alias, keyword] of searchAliases) {
    if (alias.startsWith(term) || (alias.length >= 5 && Math.abs(alias.length - term.length) <= 1 && editDistance(term, alias) === 1)) {
      matches.add(keyword);
    }
    if (key && key === soundKey(alias)) soundMatches.add(keyword);
  }
  if (matches.size === 1) return [...matches][0];
  return matches.size === 0 && soundMatches.size === 1 ? [...soundMatches][0] : term;
}

function matchWord(term: string, names: string[], details: string[], joinedNames: Map<string, string>, literal: boolean) {
  if (names.includes(term)) return { term, edits: 0, score: 0 };
  if (names.some((word) => word.startsWith(term))) return { term, edits: 0, score: 1 };
  if (details.includes(term)) return { term, edits: 0, score: 2 };
  if (term.length > 1 && details.some((word) => word.startsWith(term))) return { term, edits: 0, score: 3 };
  const splitName = joinedNames.get(term);
  if (!literal && splitName) return { term: splitName, edits: 0, score: 1 };
  if (literal || !/^\p{L}{3,}$/u.test(term) || term.length > 40) return null;

  const maxEdits = term.length >= 5 ? 2 : 1;
  const key = soundKey(term);
  let closest: { term: string; edits: number; score: number } | null = null;
  for (const word of names) {
    if (!/^\p{L}{3,}$/u.test(word)) continue;
    const singular = word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;
    const fullEdits = Math.min(...[word, singular].map((candidate) =>
      Math.abs(candidate.length - term.length) <= maxEdits ? editDistance(term, candidate) : Infinity
    ));
    const prefixEdits = term.length >= 4 && word.length > term.length + 1
      ? editDistance(term, word.slice(0, term.length + 1))
      : Infinity;
    const partial = prefixEdits === 1 && prefixEdits < fullEdits;
    const soundsAlike = !partial && key && fullEdits > maxEdits && key === soundKey(singular);
    const edits = soundsAlike ? 2 : partial ? prefixEdits : fullEdits;
    const score = edits * 4 + Number(partial || soundsAlike);
    if ((edits <= maxEdits || soundsAlike) && (!closest || score < closest.score)) {
      closest = { term: word, edits, score };
    }
  }
  return closest;
}

export function searchCatalog<T>(items: T[], query: string, fields: (item: T) => SearchFields, literal = false): SearchResult<T> {
  if (!query.trim()) return { products: items.slice() };
  const originalTerms = words(query.slice(0, 200));
  const [firstTerm] = originalTerms;
  if (!firstTerm) return { products: [] };
  if (originalTerms.length === 1 && Array.from(firstTerm).length === 1) {
    return {
      products: items.filter((item) => words(fields(item).names[0]).some((word) => word.startsWith(firstTerm))),
    };
  }

  const meaningfulTerms = originalTerms.filter((term) => !hindiFillerWords.has(term));
  const translatedTerms = meaningfulTerms.map(resolveAlias);
  const terms = literal || !translatedTerms.length ? originalTerms : translatedTerms;
  const translated = !literal && terms.some((term, index) => term !== meaningfulTerms[index]);
  const phrase = terms.join(" ");
  const fallbackMatches: { item: T; matchedWords: number; edits: number; score: number; matchesLastWord: boolean }[] = [];

  const matches = items.flatMap((item) => {
    const { names, details = [] } = fields(item);
    const nameFields = names.map((name) => words(name ?? "").join(" "));
    const displayWords = words(names[0]);
    const nameWords = [...new Set(nameFields.flatMap((name) => words(name)))];
    const detailWords = details.flatMap((detail) => words(detail ?? ""));
    const joinedNames = new Map<string, string>();
    for (const name of nameFields) {
      const tokens = name.split(" ");
      for (let index = 0; index < tokens.length - 1; index++) {
        const pair = tokens.slice(index, index + 2);
        joinedNames.set(pair.join(""), pair.join(" "));
      }
    }
    const matches = terms.map((term) => matchWord(term, term.length === 1 ? displayWords : nameWords,
      detailWords, joinedNames, literal));
    if (matches.some((match) => match === null)) {
      if (!literal && terms.length > 1) {
        const matchedWords = new Map<string, NonNullable<ReturnType<typeof matchWord>>>();
        let matchesLastWord = false;
        for (const [index, match] of matches.entries()) {
          const term = terms[index];
          if (!match || commonWords.has(term) || commonWords.has(match.term)) continue;
          if (match.score === 2 || match.score === 3) continue;
          const isTrailingNamePrefix = index === terms.length - 1
            && displayWords.some((word) => word.startsWith(term));
          if (term.length < 3 && !isTrailingNamePrefix) continue;
          matchesLastWord ||= isTrailingNamePrefix;

          const previous = matchedWords.get(match.term);
          if (!previous || match.score < previous.score) {
            matchedWords.set(match.term, match);
          }
        }
        if (matchedWords.size) {
          const evidence = [...matchedWords.values()];
          const edits = evidence.reduce((sum, match) => sum + match.edits, 0);
          const score = evidence.reduce((sum, match) => sum + match.score, 0);
          fallbackMatches.push({ item, matchedWords: matchedWords.size, edits, score, matchesLastWord });
        }
      }
      return [];
    }

    const edits = matches.reduce((sum, match) => sum + (match?.edits ?? 0), 0);
    const exactNamePhrase = nameFields.some((name) => ` ${name} `.includes(` ${phrase} `));
    const score = matches.reduce((sum, match) => sum + (match?.score ?? 0), 0) - Number(exactNamePhrase);
    const correction = matches.map((match) => match?.term).join(" ");
    const usesDetails = matches.some((match) => match?.score === 2 || match?.score === 3);
    return [{ item, edits, score, correction, usesDetails }];
  }).sort((first, second) => first.edits - second.edits
    || Number(first.usesDetails) - Number(second.usesDetails)
    || first.score - second.score);

  const best = matches[0];
  if (!best && fallbackMatches.length) {
    fallbackMatches.sort((first, second) => second.matchedWords - first.matchedWords
      || first.edits - second.edits
      || Number(second.matchesLastWord) - Number(first.matchesLastWord)
      || first.score - second.score);
    const strongest = fallbackMatches[0];
    return {
      products: fallbackMatches
        .filter(({ matchedWords, edits, matchesLastWord }) => matchedWords === strongest.matchedWords
          && edits === strongest.edits && matchesLastWord === strongest.matchesLastWord)
        .map(({ item }) => item),
      partialMatch: true,
    };
  }
  return {
    products: matches
      .filter(({ edits, usesDetails }) => edits === best?.edits && (best.usesDetails || !usesDetails))
      .map(({ item }) => item),
    correction: best && (best.edits || translated || best.correction !== phrase)
      ? { query: best.correction, automatic: best.edits <= 1 }
      : undefined,
  };
}
