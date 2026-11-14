import { WorkspaceBackupButton } from "./workspace-backup-button";
import { sections } from "./sections";
import { Nav } from "./navigation";
import { SearchDialog } from "./search-dialog";
import { Overview } from "./overview";
import { Lexicon } from "./lexicon";
import React, {
  useState,
  useEffect,
  useRef,
  useSyncExternalStore,
  Component,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Button,
  Dialog,
  Modal,
  ModalOverlay,
  Heading,
} from "react-aria-components";
import {
  Menu,
  Plus,
  Search,
  X,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Check,
  Ellipsis,
  ArrowUpRight,
} from "lucide-react";
import type { Section } from "./types";
import "./studio.css";
import { SyntaxPanel } from "./syntax-panel";
const bridge = window.StudioBridge;
const useWorkspace = () =>
  useSyncExternalStore(bridge.subscribe, bridge.getSnapshot);
function ContentIsland({ active }: { active: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = document.getElementById("view");
    if (node) host.current?.append(node);
  }, []);
  return <div className="m-island" ref={host} hidden={!active} />;
}
function Notices() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    for (const id of ["storageNotice", "removalUndoNotice"]) {
      const node = document.getElementById(id);
      if (node) host.current?.append(node);
    }
  }, []);
  return <div className="m-notices" ref={host} />;
}
function App() {
  const s = useWorkspace();
  const [expanded, setExpanded] = useState(false),
    [searchOpen, setSearchOpen] = useState(false),
    [menuOpen, setMenuOpen] = useState(false);
  const main = useRef<HTMLElement>(null),
    previous = useRef(s.module + ":" + s.view + ":" + s.languageId);
  const migrated =
    s.module === "overview" ||
    s.module === "syntax" ||
    (s.module === "lexicon" && s.view === "entries");
  const go = async (id: Section, view?: string) => {
    if (await bridge.navigate(id, view)) {
      setMenuOpen(false);
    }
  };
  useEffect(() => {
    const key = s.module + ":" + s.view + ":" + s.languageId;
    if (previous.current !== key) {
      previous.current = key;
      requestAnimationFrame(() => {
        main.current
          ?.querySelector<HTMLElement>("h1")
          ?.focus({ preventScroll: true });
      });
    }
  }, [s.module, s.view, s.languageId]);
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  const current = sections.find((x) => x.id === s.module)!;
  return (
    <div className={"m-app " + (expanded ? "rail-expanded" : "")}>
      <a href="#main" className="m-skip">
        Skip to main content
      </a>
      <header className="m-appbar">
        <Button
          className="m-iconbutton m-mobilemenu"
          aria-label="Open navigation"
          onPress={() => setMenuOpen(true)}
        >
          <Menu />
        </Button>
        <div className="m-brand">
          <span className="m-seal" aria-hidden="true">
            ʃ
          </span>
          <span>
            Conlang Studio<small>LANGUAGE ATELIER</small>
          </span>
        </div>
        <label className="m-language">
          <span className="m-projectmark" aria-hidden="true">
            ✳
          </span>
          <span>
            <small>LANGUAGE</small>
            <select
              aria-label="Active language"
              value={s.languageId}
              onChange={(e) => bridge.selectLanguage(e.target.value)}
            >
              {s.languages.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                  {l.autonym ? " · " + l.autonym : ""}
                </option>
              ))}
            </select>
          </span>
        </label>
        <Button
          className="m-appsearch"
          onPress={() => setSearchOpen(true)}
          aria-label="Search tools and words"
        >
          <span>
            <Search />
            <span>Find tools and words…</span>
          </span>
          <kbd>Ctrl / ⌘ K</kbd>
        </Button>
        <div className="m-headeractions">
          <span
            className={"m-savestate " + (s.warning ? "warning" : "")}
            role="status"
            aria-live="polite"
          >
            {!s.warning && <Check aria-hidden="true" />}
            {s.status}
          </span>
          <Button
            className="m-button primary m-quickadd"
            onPress={() => bridge.editWord()}
            aria-label="Add a word"
          >
            <Plus />
            <span>New word</span>
          </Button>
          <WorkspaceBackupButton
            className="m-iconbutton m-export"
            label="Download workspace backup"
            iconOnly
          />
        </div>
      </header>
      <aside className="m-rail" aria-label="Workspace navigation">
        <Button
          className="m-railresize"
          aria-label={expanded ? "Collapse navigation" : "Expand navigation"}
          onPress={() => setExpanded(!expanded)}
        >
          {expanded ? <PanelLeftClose /> : <PanelLeftOpen />}
          {expanded && <span>Collapse navigation</span>}
        </Button>
        <Nav current={s.module} onGo={(id) => go(id)} expanded={expanded} />
        <Button className="m-newlanguage" onPress={bridge.newLanguage}>
          <Plus />
          {expanded ? "New language" : "New"}
        </Button>
      </aside>
      <main className="m-main" id="main" ref={main} tabIndex={-1}>
        <div className="m-breadcrumb">
          <span>Studio</span>
          <ChevronRight />
          <span>{current.name}</span>
          <span className="m-buildlabel">Preview · distributed generation settings</span>
        </div>
        <Notices />
        {s.module === "syntax" && (
          <SyntaxPanel key={s.languageId} s={s} onGo={go} />
        )}{" "}
        {s.module === "overview" && <Overview s={s} onGo={go} />}{" "}
        {s.module === "lexicon" && s.view === "entries" && (
          <Lexicon key={s.languageId} s={s} onGo={go} />
        )}
        <ContentIsland active={!migrated} />
        <footer className="m-footer">
          <span>Conlang Studio · Your language, your decisions.</span>
          <Button className="m-textbutton" onPress={() => go("settings")}>
            Workspace & backups
            <ArrowUpRight />
          </Button>
        </footer>
      </main>
      <nav className="m-dock" aria-label="Quick navigation">
        {sections
          .filter((x) =>
            ["overview", "sounds", "lab", "lexicon"].includes(x.id),
          )
          .map((x) => (
            <Button
              key={x.id}
              aria-current={s.module === x.id ? "page" : undefined}
              className={s.module === x.id ? "active" : ""}
              onPress={() => go(x.id)}
            >
              <x.icon />
              <span>{x.name}</span>
            </Button>
          ))}
        <Button onPress={() => setMenuOpen(true)}>
          <Ellipsis />
          <span>All tools</span>
        </Button>
      </nav>
      <SearchDialog
        open={searchOpen}
        setOpen={setSearchOpen}
        workspace={s}
        onGo={go}
      />
      <ModalOverlay
        className="m-overlay m-navigationoverlay"
        isOpen={menuOpen}
        onOpenChange={setMenuOpen}
        isDismissable
      >
        <Modal className="m-navigationmodal">
          <Dialog aria-label="All workspace sections">
            <div className="m-sectionheading">
              <Heading slot="title">Your workspace</Heading>
              <Button
                className="m-iconbutton"
                aria-label="Close navigation"
                onPress={() => setMenuOpen(false)}
              >
                <X />
              </Button>
            </div>
            <Nav current={s.module} onGo={(id) => go(id)} expanded />
            <Button
              className="m-button"
              onPress={() => {
                setMenuOpen(false);
                requestAnimationFrame(bridge.newLanguage);
              }}
            >
              <Plus />
              New language
            </Button>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
class Boundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    if (this.state.error)
      return (
        <div className="m-fatal">
          <h1>The new interface could not start.</h1>
          <p>
            Your workspace has not been reset. You can reload or open the
            retained interface.
          </p>
          <a href="?legacy=1">Open retained interface</a>
        </div>
      );
    return this.props.children;
  }
}
if (bridge)
  createRoot(document.getElementById("studio-root")!).render(
    <Boundary>
      <App />
    </Boundary>,
  );
