import type { CollectionEntry } from "astro:content"
import { createEffect, createSignal, For, onMount } from "solid-js"
import Fuse from "fuse.js"
import ArrowCard from "@components/ArrowCard"
import SearchBar from "@components/SearchBar"
import { t } from "@i18n/ui"

type Props = {
  entry_name: string
  data: CollectionEntry<"projects">[]
  locale?: string
}

export default function SearchCollection({ entry_name, data, locale = "zh" }: Props) {
  const [query, setQuery] = createSignal("");
  const [collection, setCollection] = createSignal<CollectionEntry<"projects">[]>([])
  const [descending, setDescending] = createSignal(false);

  const fuse = new Fuse(data, {
    keys: ["slug", "data.title", "data.summary", "data.summary_en", "data.tags"],
    includeMatches: true,
    minMatchCharLength: 2,
    threshold: 0.4,
  })

  createEffect(() => {
    const filtered = query().length < 2
      ? data
      : fuse.search(query()).map((result) => result.item);
    setCollection(descending() ? filtered.toReversed() : filtered)
  })

  function toggleDescending() {
    setDescending(!descending())
  }

  const onSearchInput = (e: Event) => {
    const target = e.target as HTMLInputElement
    setQuery(target.value)
  }

  onMount(() => {
    const wrapper = document.getElementById("search-collection-wrapper");
    if (wrapper) {
      wrapper.style.minHeight = "unset";
    }
  })

  const showingText = t(locale, "projects.showing", String(collection().length), String(data.length), entry_name)
  const sortText = descending() ? t(locale, "projects.sort.desc") : t(locale, "projects.sort.asc")
  const searchPlaceholder = t(locale, "search.placeholder")

  return (
    <div>
      {/* Search Bar */}
      <div class="max-w-md mb-6">
        <SearchBar onSearchInput={onSearchInput} query={query} setQuery={setQuery} placeholderText={searchPlaceholder} />
      </div>
      {/* Posts */}
      <div>
        <div class="flex flex-col">
          {/* Info Bar */}
          <div class='flex justify-between flex-row mb-2'>
            <div class="text-sm uppercase">
              {showingText}
            </div>
            <button onClick={toggleDescending} class='flex items-center flex-row gap-1 stroke-neutral-400 dark:stroke-neutral-500 hover:stroke-neutral-600 hover:dark:stroke-neutral-300 text-neutral-400 dark:text-neutral-500 hover:text-neutral-600 hover:dark:text-neutral-300'>
              <div class="text-sm uppercase">
                {sortText}
              </div>
              <svg
                class="size-5 left-2 top-[0.45rem]"
              >
                <use href={`/ui.svg#sort-descending`} class={descending() ? "block" : "hidden"}></use>
                <use href={`/ui.svg#sort-ascending`} class={descending() ? "hidden" : "block"}></use>
              </svg>
            </button>
          </div>
          <ul class="flex flex-col gap-3">
            <For each={collection()}>
              {(entry) => (
                <li>
                  <ArrowCard entry={entry} locale={locale} />
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
    </div>
  )
}
