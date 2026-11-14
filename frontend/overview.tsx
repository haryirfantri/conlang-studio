import { ActionButton } from "./components/action-button";
import { Button } from "react-aria-components";
import { ArrowRight, ArrowUpRight, AudioLines, Blocks, BookOpen, Braces, FileText, HardDrive, Plus } from "lucide-react";
import type { Snapshot, Section } from "./types";
import { WorkspaceBackupButton } from "./workspace-backup-button";
const bridge = window.StudioBridge;

export function Overview({ s, onGo }: { s: Snapshot; onGo: (id: Section, view?: string) => void }) {
  const recent = s.language.words.slice(-5).reverse();
  const notes = Object.values(s.language.grammar).filter(note => note.trim()).length;
  const areas = [
    { id: "sounds" as Section, view: "chart", title: "Sounds & syllables", description: "Choose the sounds. Decide how they come together.", detail: `${s.soundCount} inventory entries`, icon: AudioLines, number: "01" },
    { id: "lab" as Section, view: "generate", title: "Forms & morphemes", description: "Explore new forms and build the pieces of a word.", detail: `${s.bankCount} morphemes in bank`, icon: Blocks, number: "02" },
    { id: "syntax" as Section, title: "Structure & expression", description: "Describe patterns, relationships and example analyses.", detail: "Open Syntax", icon: Braces, number: "03" },
    { id: "lexicon" as Section, view: "entries", title: "Words & meanings", description: "Collect words, refine senses and connect ideas.", detail: `${s.wordCount} lexical entries`, icon: BookOpen, number: "04" },
  ];
  return (
    <div className="desk-overview">
      <header className="desk-cover">
        <div>
          <span className="m-eyebrow">LANGUAGE NOTEBOOK / OVERVIEW</span>
          <h1 tabIndex={-1}>{s.language.name}</h1>
          {s.language.autonym && <p className="desk-autonym">{s.language.autonym}</p>}
          <p className="desk-description">{s.language.description || s.language.culture || "A place to shape sounds, build words, and give your language its own character."}</p>
        </div>
        <ActionButton variant="secondary" onPress={() => onGo("settings")}>Edit language <ArrowUpRight aria-hidden="true" /></ActionButton>
      </header>
      <section className="desk-storage" aria-label="Workspace storage">
        <HardDrive aria-hidden="true" />
        <div><strong>Local workspace</strong><span>Saved in this browser. No cloud sync; keep a backup before clearing site data or switching devices.</span></div>
        <WorkspaceBackupButton className="m-textbutton" />
      </section>
      <div className="desk-counts" aria-label="Language at a glance">
        {[
          { label: "inventory entries", count: s.soundCount, id: "sounds" as Section, view: "chart" },
          { label: "morphemes", count: s.bankCount, id: "lab" as Section, view: "bank" },
          { label: "lexical entries", count: s.wordCount, id: "lexicon" as Section, view: "entries" },
          { label: "grammar notes", count: notes, id: "grammar" as Section },
        ].map(item => <Button key={item.label} className="desk-count" onPress={() => onGo(item.id, item.view)}><strong>{item.count.toLocaleString()}</strong><span>{item.label}</span><ArrowUpRight aria-hidden="true" /></Button>)}
      </div>
      <div className="desk-columns">
        <section aria-labelledby="desk-work-title">
          <div className="m-sectionheading"><div><span className="m-eyebrow">THE WORKSPACE</span><h2 id="desk-work-title">Follow your next idea.</h2></div></div>
          <p className="desk-sectionintro">Start wherever inspiration takes you. There is no required order.</p>
          <div className="desk-areas">{areas.map(area => <Button className="desk-area" key={area.id} onPress={() => onGo(area.id, area.view)}>
            <span className="desk-index" aria-hidden="true">{area.number}</span>
            <span className="desk-areaicon"><area.icon aria-hidden="true" /></span>
            <span className="desk-areacopy"><strong>{area.title}</strong><span>{area.description}</span><small>{area.detail}</small></span>
            <ArrowRight aria-hidden="true" />
          </Button>)}</div>
          <Button className="desk-noteslink" onPress={() => onGo("grammar")}><FileText aria-hidden="true" /><span>Just want to write? Open your grammar notes.</span><ArrowUpRight aria-hidden="true" /></Button>
        </section>
        <aside className="desk-margin" aria-label="Your language notebook">
          <section className="desk-recent" aria-labelledby="desk-recent-title">
            <div className="m-sectionheading"><h2 id="desk-recent-title">Latest words</h2><ActionButton variant="quiet" onPress={() => onGo("lexicon", "entries")}>View all <ArrowUpRight aria-hidden="true" /></ActionButton></div>
            {recent.length ? <div>{recent.map(word => <Button key={word.id} className="desk-word" onPress={() => bridge.editWord(word.id)}><strong>{word.word}</strong>{word.ipa && <span className="m-ipa">/{word.ipa}/</span>}<span>{word.meaning}</span></Button>)}</div> : <div className="desk-emptywords"><span className="desk-emptymark" aria-hidden="true">a / ɑ</span><h3>Your first word belongs here.</h3><p>Start with a word you know, or find an unexpected form in Morphology.</p></div>}
            <ActionButton variant="primary" onPress={() => bridge.editWord()}><Plus aria-hidden="true" />Add a word</ActionButton>
          </section>
          {!!s.pendingMatches && <Button className="desk-reviewlink" onPress={() => onGo("lexicon", "matches")}><span><strong>{s.pendingMatches} entries to review</strong><small>Resolve suggested concept matches.</small></span><ArrowRight aria-hidden="true" /></Button>}
          <details className="desk-startguide"><summary>Getting started</summary><ol><li>Name your language in Language settings.</li><li>Choose a few sounds, add a word, or write a grammar note.</li><li>Download a JSON backup to keep a portable copy.</li></ol><ActionButton variant="quiet" onPress={() => onGo("settings")}>Language settings <ArrowUpRight aria-hidden="true" /></ActionButton></details>
        </aside>
      </div>
    </div>
  );
}
