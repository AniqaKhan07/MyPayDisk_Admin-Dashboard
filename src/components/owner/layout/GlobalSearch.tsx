"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { History, Search, X } from "lucide-react";
import { searchRecords, type SearchEntry } from "@/components/owner/layout/search-index";
import { storageKeys, usePersistentState } from "@/lib/owner-storage";
import { useDismiss } from "@/lib/use-dismiss";

const NO_RECENT: readonly SearchEntry[] = [];
const MAX_RECENT = 5;

function isEntryList(value: unknown): value is readonly SearchEntry[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        typeof item.label === "string" &&
        typeof item.href === "string" &&
        item.href.startsWith("/owner") &&
        typeof item.kind === "string",
    )
  );
}

/** Figma "Global search" (67:88): 264px field with ⌘K, results dropdown and recent picks. */
export function GlobalSearch() {
  const router = useRouter();
  const listId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [recent, setRecent, clearRecent] = usePersistentState(storageKeys.searchRecent, NO_RECENT, isEntryList);

  const results = useMemo(() => searchRecords(query), [query]);
  const showingRecent = query.trim() === "";
  const items = showingRecent ? recent : results;

  const close = useCallback(() => setOpen(false), []);
  useDismiss(wrapperRef, open, close);

  // ⌘K / Ctrl+K focuses the search from anywhere in the portal.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const select = (entry: SearchEntry) => {
    setRecent((previous) => [entry, ...previous.filter((item) => item.href !== entry.href)].slice(0, MAX_RECENT));
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
    router.push(entry.href);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setHighlight((index) => (items.length ? (index + 1) % items.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((index) => (items.length ? (index - 1 + items.length) % items.length : 0));
    } else if (event.key === "Enter") {
      const entry = items[highlight] ?? items[0];
      if (entry) {
        event.preventDefault();
        select(entry);
      }
    }
  };

  const activeId = open && items[highlight] ? `${listId}-${highlight}` : undefined;

  return (
    <div ref={wrapperRef} className="relative hidden md:block">
      <label className="flex h-[34px] w-[264px] items-center gap-2 rounded-[7px] border border-border bg-surface px-3 focus-within:border-primary">
        <span className="sr-only">Search across the platform</span>
        <Search className="size-[15px] shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setHighlight(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search across the platform"
          className="min-w-0 flex-1 bg-transparent text-[11px] leading-[1.45] text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="shrink-0 font-sans text-[10px] leading-[1.45] text-muted-foreground">⌘ K</kbd>
      </label>

      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-[340px] overflow-hidden rounded-lg border border-border bg-background shadow-lg">
          {showingRecent && (
            <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
              <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Recent</p>
              {recent.length > 0 && (
                <button type="button" onClick={clearRecent} className="text-[10px] font-medium text-primary hover:underline">
                  Clear
                </button>
              )}
            </div>
          )}

          <ul id={listId} role="listbox" aria-label="Search results" className="max-h-80 overflow-y-auto p-1">
            {items.map((entry, index) => (
              <li
                key={entry.href}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === highlight}
                onPointerEnter={() => setHighlight(index)}
                onClick={() => select(entry)}
                className={`flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 ${
                  index === highlight ? "bg-primary-soft" : ""
                }`}
              >
                {showingRecent ? (
                  <History className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                ) : (
                  <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-foreground">{entry.label}</span>
                  <span className="block truncate text-[10px] text-muted-foreground">{entry.detail}</span>
                </span>
                <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">
                  {entry.kind}
                </span>
              </li>
            ))}
          </ul>

          {items.length === 0 && (
            <p className="flex items-center gap-2 px-3 pb-3 text-[11px] text-muted-foreground">
              {showingRecent ? (
                "Search professionals, clients, bookings, payments or pages."
              ) : (
                <>
                  <X className="size-3.5" aria-hidden />
                  No matches for “{query.trim()}”.
                </>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
