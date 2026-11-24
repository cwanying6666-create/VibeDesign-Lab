import { folderCollections } from '../content.ts';
import { feishuArchive } from '../feishuArchive.ts';
export const shelfGroups = folderCollections.map((group, categoryIndex) => ({
  id: group.id, title: group.title, categoryIndex, theme: group.theme,
  articles: [...(group.articles ?? []), ...(feishuArchive[group.id] ?? [])].map(article => ({
    ...article, id: article.href, category: group.id, categoryTitle: group.title,
  })),
}));
export type ShelfArticle = (typeof shelfGroups)[number]['articles'][number];
export function shelfSlots(count: number) {
  const rows = count === 9 ? [3, 3, 3] : [4, 4, 3];
  let index = 0;
  return rows.flatMap((columns, row) => Array.from({ length: columns }, (_, column) => ({
    index: index++, row, column, columns,
    x: (column - (columns - 1) / 2) * (columns === 3 ? .78 : .61),
    y: [3.98, 2.64, 1.30][row],
  })));
}
