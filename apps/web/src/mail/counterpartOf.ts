import type { MailMessageListItem } from "@appligator/shared";

export function counterpartOf({ folder, from, to }: MailMessageListItem) {
  return folder === "sent" ? to : from;
}
