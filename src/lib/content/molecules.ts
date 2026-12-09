/**
 * Composition parsing, in its own module so `scripts/seed.ts` can import it
 * without pulling in the `server-only` database client from `index.ts`.
 */

/**
 * Splits a composition string into its individual molecule names.
 *
 * "Tolperisone 150mg + Paracetamol 325mg" -> ["Tolperisone", "Paracetamol"]
 *
 * Derived rather than authored: the molecules are already in the composition,
 * and duplicating them by hand would let the two drift. This is what makes
 * search-by-molecule possible, which is the reason this audience visits.
 *
 * Note that a legitimate molecule name can contain a digit — "Vitamin D3" —
 * so only strengths with a unit are stripped, not every number.
 */
export function deriveMolecules(composition: string): string[] {
  return composition
    .split("+")
    .map((part) =>
      part
        // Drop strengths and units — "150mg", "2.5 mg", "10 IU", "5%".
        .replace(/\d+(\.\d+)?\s*(mg|mcg|g|ml|iu|%)\b/gi, "")
        // Drop parenthetical qualifiers, e.g. "(as besylate)".
        .replace(/\([^)]*\)/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/[.,;]$/, ""),
    )
    .filter((molecule) => molecule.length > 1);
}
