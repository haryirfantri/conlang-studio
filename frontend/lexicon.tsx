import { ActionButton } from "./components/action-button";
import { useState, useEffect, useMemo } from "react";
import { Button, TextField, Input, Label } from "react-aria-components";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type PaginationState,
} from "@tanstack/react-table";
import {
  Plus,
  X,
  BookOpen,
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  SlidersHorizontal,
} from "lucide-react";
import type { Snapshot, Section, Word } from "./types";
import { normalize, searchableWord, pageNumber } from "./lexicon-model";
const bridge = window.StudioBridge;
interface BrowserState {
  query: string;
  cls: string;
  link: string;
  sorting: SortingState;
  pagination: PaginationState;
  filtersOpen: boolean;
}
const browsing = new Map<string, BrowserState>();
export function Lexicon({
  s,
  onGo,
}: {
  s: Snapshot;
  onGo: (id: Section, view?: string) => void;
}) {
  const initial = browsing.get(s.languageId) || {
    query: "",
    cls: "",
    link: "",
    sorting: [{ id: "word", desc: false }],
    pagination: { pageIndex: 0, pageSize: 50 },
    filtersOpen: false,
  };
  const [query, setQuery] = useState(initial.query),
    [cls, setClass] = useState(initial.cls),
    [link, setLink] = useState(initial.link),
    [sorting, setSorting] = useState<SortingState>(initial.sorting),
    [pagination, setPagination] = useState<PaginationState>(initial.pagination),
    [filtersOpen, setFiltersOpen] = useState(initial.filtersOpen);
  const [selection, setSelection] = useState<Record<string, boolean>>(() =>
      Object.fromEntries(s.selectedIds.map((id) => [id, true])),
    ),
    [jump, setJump] = useState(String(initial.pagination.pageIndex + 1));
  const labels = useMemo(
    () => new Map(s.catalog.map((c) => [c.id, c.label])),
    [s.catalog],
  );
  const wordIds = useMemo(
    () => new Set(s.language.words.map((w) => w.id)),
    [s.language.words],
  );
  const data = useMemo(
    () =>
      s.language.words
        .filter(
          (w) =>
            (!cls || w.pos === cls) &&
            (!link ||
              (link === "yes") === !!w.senses?.some((x) => x.conceptId)),
        )
        .map((w) => ({
          ...w,
          _search: searchableWord(w, labels, bridge.searchText(w)),
        })),
    [s.language.words, labels, cls, link],
  );
  const classes = useMemo(
    () =>
      [...new Set(s.language.words.map((w) => w.pos).filter(Boolean))].sort(),
    [s.language.words],
  );
  const columns = useMemo<ColumnDef<Word>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <label className="m-check">
            <input
              type="checkbox"
              aria-label="Select this page"
              checked={table.getIsAllPageRowsSelected()}
              ref={(el) => {
                if (el) el.indeterminate = table.getIsSomePageRowsSelected();
              }}
              onChange={table.getToggleAllPageRowsSelectedHandler()}
            />
          </label>
        ),
        cell: ({ row }) => (
          <label className="m-check">
            <input
              type="checkbox"
              aria-label={"Select " + row.original.word}
              checked={row.getIsSelected()}
              onChange={row.getToggleSelectedHandler()}
            />
          </label>
        ),
        enableSorting: false,
        enableGlobalFilter: false,
      },
      {
        accessorKey: "word",
        id: "word",
        header: "Word & pronunciation",
        cell: ({ row }) => (
          <div className="m-wordcell">
            <Button
              className="m-wordlink"
              data-modern-word={row.original.id}
              onPress={() => bridge.details(row.original.id)}
            >
              {row.original.word}
            </Button>
            {row.original.ipa && (
              <span className="m-ipa">/{row.original.ipa}/</span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "meaning",
        header: "Meaning & concept",
        cell: ({ row }) => (
          <div className="m-meaningcell">
            <span>{row.original.meaning}</span>
            {row.original.senses
              ?.filter((x) => x.conceptId)
              .slice(0, 2)
              .map((x) => (
                <span className="m-concept" key={x.id}>
                  {labels.get(x.conceptId!) || x.conceptId}
                </span>
              ))}
            {(row.original.senses?.length || 0) > 1 && (
              <small>{row.original.senses!.length} senses</small>
            )}
          </div>
        ),
      },
      {
        accessorKey: "pos",
        header: "Word class",
        cell: ({ getValue }) => (
          <span className="m-classpill">
            {String(getValue() || "Unassigned")}
          </span>
        ),
      },
      { accessorKey: "ipa", header: "IPA" },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        enableGlobalFilter: false,
        cell: ({ row }) => (
          <div className="m-rowactions">
            <ActionButton
              variant="quiet"
              onPress={() => bridge.editWord(row.original.id)}
            >
              Edit
            </ActionButton>
            <ActionButton
              variant="icon"
              aria-label={"Remove " + row.original.word}
              onPress={() => bridge.remove([row.original.id])}
            >
              <X />
            </ActionButton>
          </div>
        ),
      },
    ],
    [labels],
  );
  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter: query,
      sorting,
      pagination,
      rowSelection: selection,
      columnVisibility: { ipa: false },
    },
    onGlobalFilterChange: setQuery,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setSelection,
    getRowId: (r) => r.id,
    enableRowSelection: true,
    globalFilterFn: (row, _column, value) =>
      String(row.original._search).includes(normalize(value)),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    autoResetPageIndex: false,
  });
  const pages = Math.max(1, table.getPageCount()),
    matches = table.getFilteredRowModel().rows.length,
    page = table.getState().pagination.pageIndex + 1,
    selected = Object.keys(selection).filter(
      (id) => selection[id] && wordIds.has(id),
    ),
    visibleSelected = table
      .getRowModel()
      .rows.filter((r) => selection[r.id]).length;
  useEffect(() => {
    browsing.set(s.languageId, {
      query,
      cls,
      link,
      sorting,
      pagination,
      filtersOpen,
    });
  }, [s.languageId, query, cls, link, sorting, pagination, filtersOpen]);
  useEffect(() => {
    if (page > pages) table.setPageIndex(pages - 1);
    setJump(String(Math.min(page, pages)));
  }, [page, pages]);
  const selectionSignature = selected.slice().sort().join("|");
  useEffect(() => {
    bridge.setSelection(selected);
  }, [selectionSignature]);
  const changedQuery = (v: string) => {
    setQuery(v);
    table.setPageIndex(0);
  };
  return (
    <>
      <div className="m-pageheading">
        <div>
          <span className="m-eyebrow">VOCABULARY & MEANING</span>
          <h1 tabIndex={-1}>Lexicon</h1>
          <p>Words, senses, and the ideas they connect.</p>
        </div>
        <ActionButton
          id="modern-add-word"
          variant="primary"
          onPress={() => bridge.editWord()}
        >
          <Plus />
          Add word
        </ActionButton>
      </div>
      <div className="m-subnav" role="group" aria-label="Lexicon views">
        <Button className="active" onPress={() => {}}>
          Entries <span>{s.wordCount}</span>
        </Button>
        <Button onPress={() => onGo("lexicon", "matches")}>
          Match review <span>{s.pendingMatches}</span>
        </Button>
      </div>
      <section className="m-panel m-lexiconpanel" aria-label="Lexicon browser">
        <div className="m-listtoolbar">
          <TextField
            className="m-searchfield"
            value={query}
            onChange={changedQuery}
          >
            <Label className="m-sr">Search lexicon</Label>
            <Search aria-hidden="true" />
            <Input
              placeholder="Search words, IPA, meanings, concepts…"
              type="search"
            />
          </TextField>
          <label className="m-listsort">
            Sort
            <select
              aria-label="Sort entries"
              value={`${sorting[0]?.id || "word"}:${sorting[0]?.desc ? "desc" : "asc"}`}
              onChange={(e) => {
                const [id, direction] = e.target.value.split(":");
                setSorting([{ id, desc: direction === "desc" }]);
                table.setPageIndex(0);
              }}
            >
              {[
                ["word", "Word"],
                ["ipa", "IPA"],
                ["meaning", "Meaning"],
                ["pos", "Word class"],
              ].flatMap(([id, label]) =>
                ["asc", "desc"].map((direction) => (
                  <option key={id + direction} value={`${id}:${direction}`}>
                    {label} · {direction === "asc" ? "A–Z" : "Z–A"}
                  </option>
                )),
              )}
            </select>
          </label>
          <Button
            className={"m-button " + (filtersOpen ? "soft" : "")}
            aria-expanded={filtersOpen}
            aria-controls="modern-filters"
            onPress={() => setFiltersOpen(!filtersOpen)}
          >
            <SlidersHorizontal />
            Filters{(cls || link) && <span className="m-dot" />}
          </Button>
          <ActionButton variant="secondary" onPress={bridge.exportCSV}>
            <Download />
            CSV
          </ActionButton>
        </div>
        <div className="m-filters" id="modern-filters" hidden={!filtersOpen}>
          <label>
            Word class
            <select
              value={cls}
              onChange={(e) => {
                setClass(e.target.value);
                table.setPageIndex(0);
              }}
            >
              <option value="">All classes</option>
              {classes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Concept links
            <select
              value={link}
              onChange={(e) => {
                setLink(e.target.value);
                table.setPageIndex(0);
              }}
            >
              <option value="">Any concept link</option>
              <option value="yes">Linked</option>
              <option value="no">Unlinked</option>
            </select>
          </label>
          <ActionButton
            variant="quiet"
            onPress={() => {
              setClass("");
              setLink("");
              changedQuery("");
            }}
          >
            Clear filters
          </ActionButton>
        </div>
        {!!selected.length && (
          <div className="m-selectionbar" role="status">
            <span>
              <strong>{selected.length} selected</strong> ·{" "}
              {selected.length - visibleSelected} off this page
            </span>
            <div>
              <ActionButton variant="quiet" onPress={() => setSelection({})}>
                Clear
              </ActionButton>
              <ActionButton
                variant="danger"
                onPress={() => bridge.remove(selected)}
              >
                Remove selected…
              </ActionButton>
            </div>
          </div>
        )}
        <div className="m-pagination">
          <span role="status" aria-live="polite">
            {matches
              ? `${(page - 1) * pagination.pageSize + 1}–${Math.min(page * pagination.pageSize, matches)} of ${matches}`
              : "0 matches"}
            {matches !== s.wordCount && ` · ${s.wordCount} total`}
          </span>
          {(matches > 25 || pagination.pageSize !== 50) && <div className="m-pagecontrols">
            <label className="m-pagesize">
              <span>Rows</span>
              <select
                aria-label="Rows per page"
                value={pagination.pageSize}
                onChange={(e) => {
                  table.setPagination({
                    pageIndex: 0,
                    pageSize: Number(e.target.value),
                  });
                }}
              >
                {[25, 50, 100].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {pages > 1 && <>
            <ActionButton
              variant="icon"
              aria-label="First page"
              isDisabled={!table.getCanPreviousPage()}
              onPress={() => table.setPageIndex(0)}
            >
              <ChevronsLeft />
            </ActionButton>
            <ActionButton
              variant="icon"
              aria-label="Previous page"
              isDisabled={!table.getCanPreviousPage()}
              onPress={() => table.previousPage()}
            >
              <ChevronLeft />
            </ActionButton>
            <form
              className="m-pagejump"
              onSubmit={(e) => {
                e.preventDefault();
                table.setPageIndex(pageNumber(Number(jump), pages) - 1);
              }}
            >
              <label>
                Page
                <input
                  aria-label="Go to page"
                  type="number"
                  min="1"
                  max={pages}
                  step="1"
                  value={jump}
                  onChange={(e) => setJump(e.target.value)}
                  onBlur={() => {
                    table.setPageIndex(pageNumber(Number(jump), pages) - 1);
                  }}
                />
              </label>
              <span>of {pages}</span>
              <button className="m-go" type="submit">
                Go
              </button>
            </form>
            <ActionButton
              variant="icon"
              aria-label="Next page"
              isDisabled={!table.getCanNextPage()}
              onPress={() => table.nextPage()}
            >
              <ChevronRight />
            </ActionButton>
            <ActionButton
              variant="icon"
              aria-label="Last page"
              isDisabled={!table.getCanNextPage()}
              onPress={() => table.setPageIndex(pages - 1)}
            >
              <ChevronsRight />
            </ActionButton>
            </>}
          </div>}
        </div>
        {matches ? (
          <div className="m-tablewrap">
            <table
              className="m-table"
              aria-label="Lexicon entries"
              data-table-controls="manual"
              data-pagination="owned"
              role="table"
            >
              <thead role="rowgroup">
                {table.getHeaderGroups().map((g) => (
                  <tr key={g.id} role="row">
                    {g.headers.map((h) => (
                      <th
                        key={h.id}
                        scope="col"
                        role="columnheader"
                        aria-sort={
                          h.column.getCanSort()
                            ? h.column.getIsSorted() === "asc"
                              ? "ascending"
                              : h.column.getIsSorted() === "desc"
                                ? "descending"
                                : "none"
                            : undefined
                        }
                      >
                        {h.column.getCanSort() ? (
                          <Button
                            className="m-sort"
                            onPress={() => h.column.toggleSorting()}
                          >
                            {flexRender(
                              h.column.columnDef.header,
                              h.getContext(),
                            )}
                            <span aria-hidden="true">
                              {h.column.getIsSorted() === "desc"
                                ? "↓"
                                : h.column.getIsSorted() === "asc"
                                  ? "↑"
                                  : "↕"}
                            </span>
                          </Button>
                        ) : (
                          flexRender(h.column.columnDef.header, h.getContext())
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody role="rowgroup">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    role="row"
                    key={row.id}
                    data-selected={row.getIsSelected()}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        role="cell"
                        key={cell.id}
                        data-column={cell.column.id}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="m-empty">
            <BookOpen />
            <h2>
              {s.wordCount ? "No matching entries" : "Your lexicon starts here"}
            </h2>
            <p>
              {s.wordCount
                ? "Try another search or clear your filters."
                : "Add a word manually, or explore new forms in Morphology."}
            </p>
            <ActionButton
              variant="secondary"
              onPress={() =>
                s.wordCount
                  ? (setQuery(""), setClass(""), setLink(""))
                  : bridge.editWord()
              }
            >
              {s.wordCount ? "Clear search & filters" : "Add your first word"}
            </ActionButton>
          </div>
        )}
        <p className="m-tablehint">
          Select this page keeps selections on other pages. CSV exports the
          complete lexicon.
        </p>
      </section>
    </>
  );
}
