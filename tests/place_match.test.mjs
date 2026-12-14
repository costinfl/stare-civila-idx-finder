// Check the map's place matching in site/index.html (run: node tests/place_match.test.mjs).
import { readFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const html = readFileSync(new URL("site/index.html", root), "utf8");
const block = /\/\/ BEGIN placeMatch[^\n]*\n([\s\S]*?)\/\/ END placeMatch/.exec(html);
if (!block) throw new Error("placeMatch block not found in site/index.html");
const { buildPlaceIndex, matchPlace, placeKey } = new Function(`${block[1]}; return { buildPlaceIndex, matchPlace, placeKey };`)();

const places = [
  ["Q1", "Botoșani", "Botoșani", {}, [47.75, 26.66]],
  ["Q2", "Apoșu", "Sibiu", { de: ["Apoșdorf"] }, [45.9, 24.5]],
  ["Q3", "Valea Mare", "Argeș", {}, [45.1, 24.9]],
  ["Q4", "Valea Mare", "Vaslui", {}, [46.6, 27.7]],
  ["Q5", "Salonta", "Bihor", { hu: ["Nagyszalonta"], de: ["Großsalontha"] }, [46.8, 21.65]],
  ["Q6", "Fără Coordonate", "Alba", {}, null],
];
const index = buildPlaceIndex(places);
const cases = [
  ["Comuna Botoșani", "Botoșani", "Q1"],
  ["Apoșul (Apoșdorf)", "Sibiu", "Q2"],
  ["Valea Mare", "Vaslui", "Q4"],
  ["Valea Mare", "Argeș", "Q3"],
  ["Valea Mare", "Cluj", null],            // two settlements of that name, neither in Cluj
  ["Nagyszalonta", "Bihor", "Q5"],
  ["nagy-szalonta", "Bihor", null],         // different word split stays unmatched
  ["Großsalontha", "Arad", "Q5"],           // not in Arad, but the only settlement with that name
  ["Fără Coordonate", "Alba", null],        // no coordinates: not on the map
  ["Alsófernezely", "Maramureș", null],
  ["", "Alba", null],
];
let failed = 0;
for (const [raw, county, want] of cases) {
  const got = matchPlace(index, raw, county)?.qid ?? null;
  if (got !== want) { failed++; console.log(`FAIL ${raw} (${county}): expected ${want}, got ${got}`); }
}
for (const [text, want] of [["Comuna Botoșani", "botosani"], ["Satu Mare", "satu mare"], ["Orașul Baia-Mare", "baia mare"]]) {
  if (placeKey(text) !== want) { failed++; console.log(`FAIL placeKey(${text}) = ${placeKey(text)}, expected ${want}`); }
}
console.log(`${cases.length + 3 - failed}/${cases.length + 3} place matches (JavaScript)`);
process.exit(failed ? 1 : 0);
