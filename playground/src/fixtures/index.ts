import type { AIRenderPart } from "parts-parser";
import { textParts } from "./textParts";
import { codeParts } from "./codeParts";
import { mixedParts } from "./mixedParts";
import { keypointsParts } from "./keypointsParts";
import { mixedWithKeypoints } from "./mixedWithKeypoints";

export interface Scenario {
  id: string;
  label: string;
  description: string;
  parts: AIRenderPart[];
}

export const scenarios: Scenario[] = [
  {
    id: "review",
    label: "Code review",
    description: "AI code review — text + code + keypoints interleaved",
    parts: mixedWithKeypoints,
  },
  {
    id: "keypoints",
    label: "Keypoints",
    description: "All keypoint variants: bullets, numbered, emoji markers, nested",
    parts: keypointsParts,
  },
  {
    id: "mixed",
    label: "Mixed",
    description: "Realistic AI response — text + code interleaved",
    parts: mixedParts,
  },
  {
    id: "text",
    label: "Text",
    description: "Markdown text: headings, lists, inline code, fenced blocks",
    parts: textParts,
  },
  {
    id: "code",
    label: "Code blocks",
    description: "Multiple code parts — TypeScript, Python, Bash, JSON",
    parts: codeParts,
  },
];
