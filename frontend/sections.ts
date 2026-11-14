import {
  AudioLines,
  BookOpen,
  Blocks,
  Braces,
  Compass,
  FileText,
  Home,
  Languages,
  Settings,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import type { Section } from "./types";
export const sections: {
  id: Section;
  name: string;
  hint: string;
  icon: LucideIcon;
  group: string;
}[] = [
  {
    id: "overview",
    name: "Overview",
    hint: "Your language at a glance",
    icon: Home,
    group: "",
  },
  {
    id: "sounds",
    name: "Phonology",
    hint: "Inventory, syllables and sound rules",
    icon: AudioLines,
    group: "Language structure",
  },
  {
    id: "lab",
    name: "Morphology",
    hint: "Generate, review and build forms",
    icon: Blocks,
    group: "Language structure",
  },
  {
    id: "syntax",
    name: "Syntax",
    hint: "Patterns, predicate frames and shared example analyses",
    icon: Braces,
    group: "Language structure",
  },
  {
    id: "orthography",
    name: "Orthography",
    hint: "Writing and contextual spelling rules",
    icon: Languages,
    group: "Language structure",
  },
  {
    id: "grammar",
    name: "Grammar",
    hint: "Notes and linked example sentences",
    icon: FileText,
    group: "Language structure",
  },
  {
    id: "lexicon",
    name: "Lexicon",
    hint: "Words, senses and pronunciation",
    icon: BookOpen,
    group: "Vocabulary & meaning",
  },
  {
    id: "semantics",
    name: "Semantics",
    hint: "Concepts, coverage and compatible suggestions",
    icon: Compass,
    group: "Vocabulary & meaning",
  },
  {
    id: "tools",
    name: "Linguistic tools",
    hint: "History, paradigms and recovery",
    icon: SlidersHorizontal,
    group: "Workspace",
  },
  {
    id: "settings",
    name: "Language settings",
    hint: "Identity, imports and backups",
    icon: Settings,
    group: "Workspace",
  },
];
