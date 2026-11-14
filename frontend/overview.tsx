import { Button } from "react-aria-components";
import {
  Plus,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Database,
  AudioLines,
  Blocks,
  Braces,
} from "lucide-react";
import type { Snapshot, Section } from "./types";
import { WorkspaceBackupButton } from "./workspace-backup-button";
const bridge = window.StudioBridge;
export function Overview({
  s,
  onGo,
}: {
  s: Snapshot;
  onGo: (id: Section, view?: string) => void;
}) {
  const recent = s.language.words.slice(-4).reverse();
  const hasWork = s.wordCount > 0 || s.bankCount > 0 ||
    Object.values(s.language.grammar).some(note => note.trim()) ||
    Object.values(s.language.syntax || {}).some(value => Array.isArray(value) && value.length > 0);
  const actions = [
    {
      id: "sounds" as Section,
      view: "chart",
      title: "Shape the sounds",
      text: "Choose phonemes and sound patterns.",
      icon: AudioLines,
      color: "ice",
    },
    {
      id: "lab" as Section,
      view: "generate",
      title: "Explore new forms",
      text: "Generate roots, affixes and particles.",
      icon: Blocks,
      color: "mint",
    },
    {
      id: "lexicon" as Section,
      view: "entries",
      title: "Grow your lexicon",
      text: "Connect words, senses and concepts.",
      icon: BookOpen,
      color: "peach",
    },
    {
      id: "grammar" as Section,
      title: "Describe the grammar",
      text: "Record rules and linked examples.",
      icon: Braces,
      color: "lilac",
    },
  ];
  const recentPanel = (
        <section className="m-panel">
          <div className="m-sectionheading">
            <h2>Recently added words</h2>
            <Button
              className="m-textbutton"
              onPress={() => onGo("lexicon", "entries")}
            >
              Open lexicon
              <ArrowRight />
            </Button>
          </div>
          {recent.length ? (
            <div className="m-recentlist">
              {recent.map((w) => (
                <Button
                  key={w.id}
                  className="m-recent"
                  onPress={() => bridge.editWord(w.id)}
                >
                  <span className="m-wordglyph" aria-hidden="true">
                    {[...w.word][0]}
                  </span>
                  <span>
                    <strong>{w.word}</strong>
                    <small>
                      {w.meaning}
                      {w.ipa && " · /" + w.ipa + "/"}
                    </small>
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </Button>
              ))}
            </div>
          ) : (
            <div className="m-empty">
              <BookOpen />
              <h3>A place for your first word</h3>
              <p>
                Add a word you already know, or explore forms in Morphology.
              </p>
              <Button className="m-button" onPress={() => bridge.editWord()}>
                Add a word
              </Button>
            </div>
          )}
        </section>
  );
  return (
    <div className="m-dashboard">
      <section className="m-storagebanner" aria-label="Workspace storage">
        <Database aria-hidden="true" />
        <div>
          <strong>Saved in this browser, on this device.</strong>
          <p>
            {hasWork ? "No cloud sync. Keep a JSON backup before clearing site data or switching devices." : "Your languages do not sync online. Clearing site data can remove them. Keep a JSON backup for recovery or transfer."}
          </p>
        </div>
        <WorkspaceBackupButton />
      </section>
      <div className="m-dashboardmain">
        <section className={"m-welcome" + (hasWork ? " m-welcome-returning" : "")}>
          <span className="m-eyebrow">YOUR LANGUAGE WORKSPACE</span>
          <h1 tabIndex={-1}>
            {hasWork
              ? "Continue your language"
              : "Every language starts somewhere."}
          </h1>
          <p>{hasWork ? s.language.name : "Follow an idea. Refine a sound. Give a new word its meaning."}</p>
          <div className="m-actions">
            <Button className="m-button dark" onPress={() => bridge.editWord()}>
              <Plus />
              Add a word
            </Button>
            <Button
              className="m-button translucent"
              onPress={() => onGo("sounds", "chart")}
            >
              Explore phonology
              <ArrowUpRight />
            </Button>
          </div>
          <span className="m-orbit" aria-hidden="true">
            ɐ
          </span>
        </section>
        {hasWork && recentPanel}
        <section>
          <div className="m-sectionheading">
            <div>
              <h2>What would you like to create?</h2>
              <p>Start anywhere. Your language has no required sequence.</p>
            </div>
          </div>
          <details className="m-startguide">
            <summary>New to Conlang Studio? Try a small first project</summary>
            <ol>
              <li>
                <strong>Name your language.</strong> Open Language settings to
                give it a name.
              </li>
              <li>
                <strong>Choose one starting point.</strong> Add a word you know,
                or explore Phonology to choose sounds. No particular word order
                or grammatical categories are required.
              </li>
              <li>
                <strong>Connect your ideas.</strong> Use Grammar for notes,
                Lexicon for words and meanings, and Syntax when you want
                structured patterns.
              </li>
              <li>
                <strong>Keep a copy.</strong> Download a workspace backup. To
                move to another browser or device, use Import or restore JSON in
                Language settings.
              </li>
            </ol>
            <div className="m-actions">
              <Button className="m-textbutton" onPress={() => onGo("settings")}>
                Open language settings
                <ArrowRight aria-hidden="true" />
              </Button>
              <Button className="m-textbutton" onPress={() => onGo("grammar")}>
                Start with notes
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </details>
          <div className="m-journeys">
            {actions.map((a) => (
              <Button
                key={a.id}
                className="m-journey"
                onPress={() => onGo(a.id, a.view)}
              >
                <span className={"m-tileicon " + a.color}>
                  <a.icon />
                </span>
                <strong>{a.title}</strong>
                <span>{a.text}</span>
                <ArrowUpRight className="m-corner" aria-hidden="true" />
              </Button>
            ))}
          </div>
        </section>
        {!hasWork && recentPanel}
      </div>
      <aside className="m-dashboardaside" aria-label="Language summary">
        <section className="m-profile">
          <span className="m-eyebrow">ACTIVE LANGUAGE</span>
          <h2>{s.language.name}</h2>
          {s.language.autonym && (
            <p className="m-autonym">{s.language.autonym}</p>
          )}
          <p>
            {s.language.description ||
              s.language.culture ||
              "A language of your own, one decision at a time."}
          </p>
          <div className="m-profiletags">
            <span>
              {s.language.order === "Undecided" || !s.language.order
                ? "Word order undecided"
                : s.language.order + " word order"}
            </span>
            <span>{s.bankCount} morphemes</span>
          </div>
          <Button
            className="m-textbutton light"
            onPress={() => onGo("settings")}
          >
            Language settings
            <ArrowUpRight />
          </Button>
        </section>
        <section className="m-panel">
          <h2>At a glance</h2>
          {[
            {
              label: "Lexical entries",
              count: s.wordCount,
              id: "lexicon" as Section,
            },
            {
              label: "Inventory entries",
              count: s.soundCount,
              id: "sounds" as Section,
            },
            {
              label: "Morphemes in bank",
              count: s.bankCount,
              id: "lab" as Section,
              view: "bank",
            },
            {
              label: "Entries to review",
              count: s.pendingMatches,
              id: "lexicon" as Section,
              view: "matches",
            },
          ].map((x) => (
            <Button
              key={x.label}
              className="m-statrow"
              onPress={() => onGo(x.id, x.view)}
            >
              <span>{x.label}</span>
              <strong>
                {x.count}
                <ArrowUpRight />
              </strong>
            </Button>
          ))}
        </section>
        <section className="m-localnote">
          <Database aria-hidden="true" />
          <div>
            <strong>Your workspace stays in this browser.</strong>
            <p>
              There is no cloud sync. Download a JSON backup before clearing
              browser data or switching devices.
            </p>
            <WorkspaceBackupButton className="m-textbutton" />
          </div>
        </section>
      </aside>
    </div>
  );
}
