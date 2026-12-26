export interface EarlierMessage {
  heading: string;
  body: string;
}

const blockTags = new Set(["P", "DIV", "LI", "BLOCKQUOTE", "PRE", "TD", "H1", "H2", "H3", "H4"]);
const maxHeaderLines = 8;
const maxReplyLineLength = 400;

const headerLine = /^(gesendet|sent|datum|date|von|from|an|to|cc|betreff|subject)\s*:\s*(.*)$/i;
const separatorLine =
  /^-{2,}\s*(original message|ursprüngliche nachricht|weitergeleitete nachricht|forwarded message)\s*-{2,}$/i;
const replyLine = /^(am|on)\s.+\s(schrieb|wrote)\b.*:$/is;

const fromLabels = new Set(["von", "from"]);
const dateLabels = new Set(["gesendet", "sent", "datum", "date"]);
const subjectLabels = new Set(["betreff", "subject"]);

function isBlock(element: Element) {
  return blockTags.has(element.tagName);
}

// The innermost blocks hold the lines of a quote header, like a single "Von: …" line.
function isInnermostBlock(element: Element) {
  return isBlock(element) && ![...element.querySelectorAll("*")].some(isBlock);
}

function linesOf(element: Element) {
  const copy = element.cloneNode(true) as Element;
  for (const lineBreak of copy.querySelectorAll("br")) lineBreak.replaceWith("\n");
  return (copy.textContent ?? "")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function nextBlock(element: Element) {
  let sibling = element.nextElementSibling;
  while (sibling && !isBlock(sibling)) sibling = sibling.nextElementSibling;
  return sibling;
}

function displayName(from: string) {
  const match = /^"?([^"<]*?)"?\s*<([^>]+)>$/.exec(from);
  if (!match) return from;
  return match[1]!.trim() || match[2]!;
}

interface Header {
  first: Element;
  last: Element;
  heading: string;
}

function headerFrom(first: Element): Header | undefined {
  const firstLines = linesOf(first);
  if (firstLines.length === 1 && replyLine.test(firstLines[0]!)) {
    if (firstLines[0]!.length > maxReplyLineLength) return undefined;
    return { first, last: first, heading: firstLines[0]!.replace(/:$/, "") };
  }

  const values = new Map<string, string>();
  let last: Element | null = first;
  let element: Element | null = first;
  while (element && values.size < maxHeaderLines) {
    const lines = linesOf(element);
    const isHeader = lines.every(
      (line) => headerLine.test(line) || (element === first && separatorLine.test(line)),
    );
    if (lines.length === 0 || !isHeader) break;

    for (const line of lines) {
      const [, label, value] = headerLine.exec(line) ?? [];
      if (label) values.set(label.toLowerCase(), value!.trim());
    }
    last = element;
    element = nextBlock(element);
  }

  const labels = [...values.keys()];
  const from = labels.find((label) => fromLabels.has(label));
  const date = labels.find((label) => dateLabels.has(label));
  const hasSubject = labels.some((label) => subjectLabels.has(label));
  if (!from || (!date && !hasSubject)) return undefined;

  const heading = [displayName(values.get(from)!), date && values.get(date)]
    .filter(Boolean)
    .join(" • ");
  return { first, last, heading };
}

function findHeader(root: Element) {
  for (const element of root.querySelectorAll("*")) {
    if (!isInnermostBlock(element)) continue;
    const header = headerFrom(element);
    if (header) return header;
  }
  return undefined;
}

function serialize(fragment: DocumentFragment) {
  const container = document.createElement("div");
  container.append(fragment);
  return container.innerHTML.replace(/(<br\s*\/?>\s*)+$/i, "").trim();
}

/**
 * Splits an email into its own text and the earlier messages it quotes, newest first. Mail
 * programs mark quotes differently, so this looks for the headers they put above them, such as
 * "Am … schrieb …:" or a block of "Von:", "Gesendet:" and "Betreff:" lines.
 */
export function splitEmailThread(html: string): { body: string; earlier: EarlierMessage[] } {
  const root = new DOMParser().parseFromString(html, "text/html").body;
  const header = findHeader(root);
  if (!header) return { body: html, earlier: [] };

  const before = root.ownerDocument.createRange();
  before.setStart(root, 0);
  before.setEndBefore(header.first);
  const body = serialize(before.cloneContents());
  if (!new DOMParser().parseFromString(body, "text/html").body.textContent?.trim()) {
    return { body: html, earlier: [] };
  }

  const after = root.ownerDocument.createRange();
  after.setStartAfter(header.last);
  after.setEnd(root, root.childNodes.length);
  const quote = splitEmailThread(serialize(after.cloneContents()));

  return {
    body,
    earlier: [{ heading: header.heading, body: quote.body }, ...quote.earlier],
  };
}
