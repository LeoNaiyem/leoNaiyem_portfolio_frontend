import { visibleTags } from "@/lib/projects";
import type { Tag } from "@/types/api";

/**
 * The `limit` items most related to `current`, by the number of tags they share. Ties keep
 * the list's own order (newest first for posts, sort order for projects). With `fill`,
 * items sharing no tags make up the numbers.
 */
export function related<T extends { id: number; tags: Tag[] }>(current: T, items: T[], limit: number, { fill = false } = {}) {
  const tags = new Set(visibleTags(current.tags).map((tag) => tag.id));

  return items
    .filter((item) => item.id !== current.id)
    .map((item, index) => ({ item, index, shared: visibleTags(item.tags).filter((tag) => tags.has(tag.id)).length }))
    .filter(({ shared }) => fill || shared > 0)
    .sort((a, b) => b.shared - a.shared || a.index - b.index)
    .slice(0, limit)
    .map(({ item }) => item);
}
