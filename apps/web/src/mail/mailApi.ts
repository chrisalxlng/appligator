import {
  activitySchema,
  mailAccountSchema,
  mailAutoAssignmentResultSchema,
  mailMessageListPageSchema,
  mailMessageSchema,
  mailMessageStatusCountsSchema,
  mailSyncResultSchema,
  type MailAccountInput,
  type MailAssignmentInput,
  type MailMessageStatus,
} from "@appligator/shared";
import type { ApiClient } from "../api/apiClient.ts";
import { listPath } from "../api/listPath.ts";

const optionalAccountSchema = mailAccountSchema.nullable();

export function createMailApi(api: ApiClient) {
  return {
    getAccount: () => api.request("/mail/account", optionalAccountSchema),
    saveAccount: (input: MailAccountInput) =>
      api.request("/mail/account", mailAccountSchema, { method: "PUT", body: input }),
    deleteAccount: () => api.requestWithoutContent("/mail/account", { method: "DELETE" }),
    setAiAssignment: (enabled: boolean) =>
      api.request("/mail/account/ai-assignment", mailAccountSchema, {
        method: "PUT",
        body: { enabled },
      }),
    sync: () => api.request("/mail/sync", mailSyncResultSchema, { method: "POST" }),
    listMessages: (phaseId: string, cursor: string | null, status: MailMessageStatus | null) =>
      api.request(
        listPath("/mail/messages", { phaseId, cursor, status }),
        mailMessageListPageSchema,
      ),
    messageStatusCounts: (phaseId: string | null) =>
      api.request(
        listPath("/mail/messages/status-counts", { phaseId }),
        mailMessageStatusCountsSchema,
      ),
    getMessage: (id: string) => api.request(`/mail/messages/${id}`, mailMessageSchema),
    assignMessage: (id: string, input: MailAssignmentInput) =>
      api.request(`/mail/messages/${id}/assignment`, activitySchema, {
        method: "POST",
        body: input,
      }),
    assignMessageAutomatically: (id: string) =>
      api.request(`/mail/messages/${id}/auto-assignment`, mailAutoAssignmentResultSchema, {
        method: "POST",
      }),
    unassignMessage: (id: string) =>
      api.requestWithoutContent(`/mail/messages/${id}/assignment`, { method: "DELETE" }),
    dismissMessage: (id: string) =>
      api.requestWithoutContent(`/mail/messages/${id}`, { method: "DELETE" }),
  };
}
