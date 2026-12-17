/**
 * Lightweight, zero-dependency typo-tolerant (Damerau-Levenshtein) product search.
 * Handles missing letters ("candl"), extra letters ("bottlee"), wrong letters ("candel"),
 * and swapped adjacent letters ("canlde", "mgu", "hampre").
 */

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function damerauLevenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        dp[i - 1][j] + 1, // deletion
        dp[i][j - 1] + 1, // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1); // adjacent transposition
      }
      dp[i][j] = best;
    }
  }
  return dp[m][n];
}

function maxAllowedDistance(tokenLen) {
  if (tokenLen <= 2) return 0;
  if (tokenLen <= 5) return 1;
  if (tokenLen <= 8) return 2;
  return 3;
}

function scoreTokenAgainstWords(token, words, baseWeight) {
  if (!token || words.length === 0) return 0;
  const maxDist = maxAllowedDistance(token.length);
  let best = 0;

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    if (!word) continue;

    // Exact word match
    if (word === token) {
      best = Math.max(best, baseWeight * 1.2);
      continue;
    }

    // Prefix match (e.g. "cand" -> "candle")
    if (token.length >= 2 && word.startsWith(token)) {
      best = Math.max(best, baseWeight * 1.0);
      continue;
    }

    // Substring match inside longer word (e.g. "mug" -> "mugs")
    if (token.length >= 3 && word.includes(token)) {
      best = Math.max(best, baseWeight * 0.85);
      continue;
    }

    // Fuzzy typo match against the whole word
    if (maxDist > 0 && Math.abs(word.length - token.length) <= maxDist) {
      const dist = damerauLevenshtein(token, word);
      if (dist <= maxDist) {
        const similarity = 1 - dist / Math.max(word.length, token.length);
        best = Math.max(best, baseWeight * Math.max(0.45, similarity));
      }
      continue;
    }

    // Fuzzy typo match against word prefix (e.g. "chocl" -> "chocolate")
    if (maxDist > 0 && word.length > token.length + 1 && token.length >= 4) {
      const prefix = word.slice(0, token.length);
      const dist = damerauLevenshtein(token, prefix);
      if (dist <= 1) {
        best = Math.max(best, baseWeight * 0.55);
      }
    }
  }

  return best;
}

function scoreProduct(product, queryNorm, tokens) {
  const titleNorm = normalize(product.title);
  const codeNorm = normalize(product.itemCode);
  const catNorm = normalize(product.category?.name || '');
  const sizeNorm = normalize(`${product.size || ''} ${(product.sizes || []).join(' ')}`);
  const descNorm = normalize(product.description);

  const titleWords = titleNorm ? titleNorm.split(' ') : [];
  const codeWords = codeNorm ? codeNorm.split(' ') : [];
  const catWords = catNorm ? catNorm.split(' ') : [];
  const sizeWords = sizeNorm ? sizeNorm.split(' ') : [];
  const descWords = descNorm ? descNorm.split(' ') : [];

  let totalScore = 0;
  let matchedTokenCount = 0;

  // Full phrase exact substring bonuses
  if (codeNorm && codeNorm.includes(queryNorm)) totalScore += 150;
  if (titleNorm && titleNorm.includes(queryNorm)) totalScore += 120;
  if (catNorm && catNorm.includes(queryNorm)) totalScore += 75;
  if (descNorm && descNorm.includes(queryNorm)) totalScore += 30;

  for (const token of tokens) {
    const tokenScore = Math.max(
      scoreTokenAgainstWords(token, codeWords, 130),
      scoreTokenAgainstWords(token, titleWords, 100),
      scoreTokenAgainstWords(token, catWords, 75),
      scoreTokenAgainstWords(token, sizeWords, 45),
      scoreTokenAgainstWords(token, descWords, 35)
    );

    if (tokenScore > 0) {
      matchedTokenCount += 1;
      totalScore += tokenScore;
    }
  }

  return { totalScore, matchedTokenCount };
}

/**
 * Search products with typo tolerance, ranked from closest match to farthest.
 * Returns matching product objects.
 */
export function searchProductsFuzzy(products, rawQuery, { limit = 0 } = {}) {
  const queryNorm = normalize(rawQuery);
  if (!queryNorm) return Array.isArray(products) ? products : [];

  const tokens = Array.from(new Set(queryNorm.split(' ').filter(Boolean)));
  if (!Array.isArray(products) || products.length === 0) return [];

  const fullMatches = [];
  const partialMatches = [];

  for (const product of products) {
    const { totalScore, matchedTokenCount } = scoreProduct(product, queryNorm, tokens);
    if (matchedTokenCount === 0 || totalScore < 20) continue;

    const entry = { product, totalScore, matchedTokenCount };
    if (matchedTokenCount === tokens.length) {
      fullMatches.push(entry);
    } else {
      partialMatches.push(entry);
    }
  }

  const sortFn = (a, b) =>
    b.matchedTokenCount - a.matchedTokenCount || b.totalScore - a.totalScore;

  // Prefer products matching every token; fall back to partial closest matches if none match all
  const ranked =
    fullMatches.length > 0 ? fullMatches.sort(sortFn) : partialMatches.sort(sortFn);

  const results = ranked.map((entry) => entry.product);
  return limit > 0 ? results.slice(0, limit) : results;
}
