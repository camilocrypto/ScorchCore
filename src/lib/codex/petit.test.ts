import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import entries from "./petit.json";

describe("Petit Codex", () => {
  it("contains unique lore and identities for 63 entries in nine chapters", () => {
    expect(entries).toHaveLength(63);
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(63);
    for (const key of ["origin", "mining", "tactic"] as const) {
      expect(new Set(entries.map((entry) => entry[key])).size).toBe(63);
      expect(entries.every((entry) => entry[key].length > 40)).toBe(true);
    }
    const kinds = new Set(entries.map((entry) => entry.kind));
    expect(kinds.size).toBe(9);
    for (const kind of kinds) {
      expect(
        entries.filter((e) => e.kind === kind).map((e) => e.number),
      ).toEqual([1, 2, 3, 4, 5, 6, 7]);
      for (const sheet of ["portraits", "poses"]) {
        const file = readFileSync(
          resolve("public/codex/petit", `${kind}-${sheet}.webp`),
        );
        expect(file.subarray(8, 12).toString()).toBe("WEBP");
      }
    }
  });

  it("preserves each archive name, rarity and base power separately from Survivor moves", () => {
    for (const entry of entries) {
      const official = JSON.parse(
        readFileSync(
          resolve(
            "public/metadata/petit",
            `coreminer-petit-${entry.metadataId}.json`,
          ),
          "utf8",
        ),
      );
      const traits = new Map(
        official.attributes.map(
          (trait: { trait_type: string; value: string | number }) => [
            trait.trait_type,
            trait.value,
          ],
        ),
      );
      expect(entry.archiveName).toBe(official.name);
      expect(entry.rarity).toBe(traits.get("Rarity"));
      expect(entry.miningPower).toBe(traits.get("Base Mining Power"));
      expect(entry.skills).toHaveLength(5);
      expect(entry.skills.some((skill) => skill.id === entry.starter)).toBe(
        true,
      );
    }
  });
});
