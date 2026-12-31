/** Breaks a text at its spaces, and only longer words within them. */
export function wrapText(text: string, maxLineLength: number) {
  const line = new RegExp(`\\S.{0,${maxLineLength - 1}}(?=\\s|$)|\\S{${maxLineLength}}`, "gsu");
  return text.match(line) ?? [];
}
