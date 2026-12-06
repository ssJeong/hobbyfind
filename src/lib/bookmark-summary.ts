export function summarizeBookmarks(hobbies: ReadonlyArray<{ category: string }>) {
  const stats = hobbies.reduce<Record<string, number>>((counts, hobby) => {
    counts[hobby.category] = (counts[hobby.category] ?? 0) + 1;
    return counts;
  }, {});

  return { stats, totalCount: hobbies.length, categoryCount: Object.keys(stats).length };
}
