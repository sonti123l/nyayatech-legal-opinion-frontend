export function extractingKeywords(contentHtml: string): string[] {
  if (!contentHtml) return [];

  const matches = contentHtml.match(/\[([^\]]+)\]/g) || [];

  const keys = matches
    .map((m) => {
      let key = m.replace(/^\[|\]$/g, "").trim();

      key = key.replace(/<[^>]+>/g, "").trim();
      key = key.includes("____") || key.includes("----") ? "" : key;
      return key.includes("Section") ? "" : key;
    })
    .filter(Boolean);

  return Array.from(new Set(keys));
}
