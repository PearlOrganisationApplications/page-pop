export const decodeHtmlEntities = (text: string) => {
  if (!text) return '';

  // Replace common HTML entities
  const entitiesDecoded = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

  // Replace <br> and </p> with line breaks before stripping tags
  const withLineBreaks = entitiesDecoded
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p\s*>/gi, '\n\n');

  // Remove all remaining HTML tags and trim
  const plainText = withLineBreaks.replace(/<[^>]+>/g, '').trim();

  // Collapse extra spaces and line breaks
  return plainText.replace(/\s+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
};
