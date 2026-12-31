import { expect, test } from "vite-plus/test";
import { splitEmailThread } from "./emailThread.ts";

const gmxReply = [
  "Ich habe eine Rückfrage.<br><br>",
  "<div><div>",
  "<div><strong>Gesendet: </strong><span>Montag, 2. November 2026 um 21:28</span><br></div>",
  '<div><strong>Von: </strong><span>"Christopher Lang" &lt;chrsalxlng@gmail.com&gt;</span><br></div>',
  "<div><strong>An: </strong><span>christopherlang-dev@gmx.net</span><br></div>",
  "<div><strong>Betreff: </strong><span>Nächster Schritt</span><br></div>",
  "</div><div><p><span>Hallo John,</span></p><p><span>wir laden dich ein.</span></p></div></div>",
].join("");

function textOf(html: string) {
  return new DOMParser().parseFromString(html, "text/html").body.textContent?.trim();
}

test("splits a reply with a block of header lines", () => {
  const { body, earlier } = splitEmailThread(gmxReply);

  expect(textOf(body)).toBe("Ich habe eine Rückfrage.");
  expect(earlier).toHaveLength(1);
  expect(earlier[0]!.heading).toBe("Christopher Lang • Montag, 2. November 2026 um 21:28");
  expect(textOf(earlier[0]!.body)).toBe("Hallo John,wir laden dich ein.");
});

test("splits a reply with the header lines in a single paragraph", () => {
  const { body, earlier } = splitEmailThread(
    [
      "<p>Danke für die Einladung.</p>",
      "<p>Von: HR Acme &lt;hr@acme.example&gt;<br>Gesendet: Freitag, 30. Oktober 2026 09:00<br>",
      "An: bewerbung@example.com<br>Betreff: Einladung</p>",
      "<p>Wir laden Sie ein.</p>",
    ].join(""),
  );

  expect(textOf(body)).toBe("Danke für die Einladung.");
  expect(earlier).toEqual([
    { heading: "HR Acme • Freitag, 30. Oktober 2026 09:00", body: "<p>Wir laden Sie ein.</p>" },
  ]);
});

test("splits a reply introduced with a line like 'On … wrote:'", () => {
  const { body, earlier } = splitEmailThread(
    "<p>Thanks!</p><div>On Fri, Oct 30, 2026 at 9:00 AM HR &lt;hr@acme.example&gt; wrote:</div><blockquote><p>We invite you.</p></blockquote>",
  );

  expect(textOf(body)).toBe("Thanks!");
  expect(earlier[0]!.heading).toBe("On Fri, Oct 30, 2026 at 9:00 AM HR <hr@acme.example> wrote");
  expect(textOf(earlier[0]!.body)).toBe("We invite you.");
});

test("splits a forwarded message below a separator line", () => {
  const { earlier } = splitEmailThread(
    "<p>FYI</p><p>-----Ursprüngliche Nachricht-----</p><p>Von: hr@acme.example</p><p>Betreff: Absage</p><p>Leider nicht.</p>",
  );

  expect(earlier).toEqual([{ heading: "hr@acme.example", body: "<p>Leider nicht.</p>" }]);
});

test("lists several earlier messages, newest first", () => {
  const { body, earlier } = splitEmailThread(
    [
      "<p>Drei</p>",
      "<p>Am 2. November 2026 um 10:00 schrieb HR &lt;hr@acme.example&gt;:</p>",
      "<p>Zwei</p>",
      "<p>Am 1. November 2026 um 09:00 schrieb Ich &lt;me@example.com&gt;:</p>",
      "<p>Eins</p>",
    ].join(""),
  );

  expect(body).toBe("<p>Drei</p>");
  expect(earlier.map(({ body }) => body)).toEqual(["<p>Zwei</p>", "<p>Eins</p>"]);
});

test("keeps an email without a quote as it is", () => {
  const html = "<p>Von: unserer Seite gibt es keine Einwände.</p><p>Gruß</p>";

  expect(splitEmailThread(html)).toEqual({ body: html, earlier: [] });
});

test("keeps an email that only consists of a quote", () => {
  const html = "<p>Von: hr@acme.example</p><p>Betreff: Absage</p><p>Leider nicht.</p>";

  expect(splitEmailThread(html)).toEqual({ body: html, earlier: [] });
});

test("needs a sender and a date or subject to treat lines as a quote header", () => {
  const html = "<p>Hallo</p><p>An: alle</p><p>Cc: niemand</p><p>Text</p>";

  expect(splitEmailThread(html).earlier).toEqual([]);
});
