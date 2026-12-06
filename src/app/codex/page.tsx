import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import PetitCodex from "./PetitCodex";

export const metadata: Metadata = createPageMetadata({
  title: "The Petit Codex | ScorchCore Protocol",
  description:
    "Explore the 63 Petit CoreMiners. Unseal their origins, read their mining profiles, and preview their Survivor combat sprites.",
  path: "/codex",
});

export default function CodexPage() {
  return <PetitCodex />;
}
