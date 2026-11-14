import { ActionButton } from "./components/action-button";
import { useState, useEffect, useMemo } from "react";
import {
  Button,
  Dialog,
  Modal,
  ModalOverlay,
  TextField,
  Input,
} from "react-aria-components";
import { Search, X, ArrowUpRight, BookOpen } from "lucide-react";
import type { Snapshot, Section } from "./types";
import { normalize } from "./lexicon-model";
import { sections } from "./sections";
const bridge = window.StudioBridge;
export function SearchDialog({
  open,
  setOpen,
  workspace,
  onGo,
}: {
  open: boolean;
  setOpen: (b: boolean) => void;
  workspace: Snapshot;
  onGo: (id: Section) => void;
}) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (open) setQuery("");
  }, [open]);
  const results = useMemo(() => {
    const term = normalize(query);
    return {
      tools: sections.filter((s) =>
        normalize(s.name + " " + s.hint).includes(term),
      ),
      words: workspace.language.words
        .filter((w) =>
          normalize([w.word, w.ipa, w.meaning, w.pos].join(" ")).includes(term),
        )
        .slice(0, 10),
    };
  }, [query, workspace.language.words]);
  return (
    <ModalOverlay
      className="m-overlay"
      isOpen={open}
      onOpenChange={setOpen}
      isDismissable
    >
      <Modal className="m-command">
        <Dialog aria-label="Search tools and words">
          <div className="m-commandhead">
            <Search aria-hidden="true" />
            <TextField
              className="m-commandfield"
              value={query}
              onChange={setQuery}
              aria-label="Search tools and words"
              autoFocus
            >
              <Input placeholder="Find a tool, word, or meaning…" />
            </TextField>
            <ActionButton
              variant="icon"
              aria-label="Close search"
              onPress={() => setOpen(false)}
            >
              <X />
            </ActionButton>
          </div>
          <div className="m-commandresults">
            <p className="m-eyebrow">Tools & sections</p>
            {results.tools.map((s) => (
              <Button
                key={s.id}
                className="m-result"
                onPress={() => {
                  setOpen(false);
                  onGo(s.id);
                }}
              >
                <s.icon aria-hidden="true" />
                <span>
                  <strong>{s.name}</strong>
                  <small>{s.hint}</small>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </Button>
            ))}
            {!!results.words.length && (
              <p className="m-eyebrow">Lexicon · up to 10 matches</p>
            )}
            {results.words.map((w) => (
              <Button
                key={w.id}
                className="m-result"
                onPress={() => {
                  setOpen(false);
                  requestAnimationFrame(() => bridge.editWord(w.id));
                }}
              >
                <BookOpen aria-hidden="true" />
                <span>
                  <strong>{w.word}</strong>
                  <small>
                    {w.meaning} {w.ipa && "· /" + w.ipa + "/"}
                  </small>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </Button>
            ))}
            {!results.tools.length && !results.words.length && (
              <p className="m-empty">
                No matches. Try another word or section name.
              </p>
            )}
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
