"use client";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useDiscovery } from "@/features/discovery/store";
import { IconButton } from "./IconButton";
import { useShellStore } from "@/stores/use-shell-store";

export function SearchInput() {
  const t = useTranslations("topbar");
  const router = useRouter();
  const query = useDiscovery(state => state.query);
  const setQuery = useDiscovery(state => state.setQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const setSearchFocused = useShellStore((state) => state.setSearchFocused);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        if (document.querySelector('[aria-modal="true"]')) return;
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    function focusFromNavigation() {
      if (document.querySelector('[aria-modal="true"]')) return;
      window.scrollTo({ top: 0, behavior: "smooth" });
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", focusSearch);
    window.addEventListener("sandabor:focus-search", focusFromNavigation);
    return () => {
      window.removeEventListener("keydown", focusSearch);
      window.removeEventListener("sandabor:focus-search", focusFromNavigation);
    };
  }, []);

  return (
    <form className="search-input" role="search" onSubmit={(event) => {
      event.preventDefault();
      const results = document.getElementById('catalog-results');
      if (results) {
        results.scrollIntoView({ block: 'start' });
        return;
      }
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      router.push('/categories' + (params.size ? '?' + params : '') + '#catalog-results');
    }}>
      <button type="submit" className="search-submit" aria-label={t("searchPlaceholder")}><Search size={19} strokeWidth={2} aria-hidden="true" /></button>
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => setSearchFocused(false)}
        placeholder={t("searchPlaceholder")}
        aria-label={t("searchPlaceholder")}
      />
      {query && (
        <IconButton
          className="search-clear"
          label={t("clearSearch")}
          icon={<X size={16} />}
          onClick={() => {
            setQuery("");
            inputRef.current?.focus();
          }}
        />
      )}
      <kbd className="search-shortcut">Ctrl K</kbd>
    </form>
  );
}
