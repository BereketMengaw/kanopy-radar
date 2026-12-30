import "server-only";

/** About 275,000 English words, loaded once and only when a project page needs them. */
let words: Promise<Set<string>> | undefined;

export async function loadDictionary(): Promise<(word: string) => boolean> {
  words ??= import("an-array-of-english-words/index.json").then((list) => new Set<string>(list.default));
  const set = await words;
  return (word) => set.has(word);
}
