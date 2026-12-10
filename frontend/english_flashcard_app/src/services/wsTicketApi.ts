import { callApi } from "./apiService";
import type { ApiCallOptions, ApiResp } from "./apiService.types";
import type {
  WebSocketTicketData,
} from "./wsTicketApi.types";

export type {
  WebSocketTicketData,
} from "./wsTicketApi.types";

export const issueWebSocketTicket = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<WebSocketTicketData>> =>
  callApi<WebSocketTicketData>("notifications/ws-ticket/", {
    method: "POST",
    ...options,
  });
