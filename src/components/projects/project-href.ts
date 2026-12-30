/** `query` is the list's query string. It travels with the link so Back can rebuild the same list. */
export function projectHref(id: string, query: string): string {
  const path = `/projects/${encodeURIComponent(id)}`;
  return query ? `${path}?${query}` : path;
}
