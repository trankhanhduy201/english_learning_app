import { callApi } from "./apiService";
import type {
  ApiCallOptions,
  ApiResp,
  WebSocketTicket,
} from "../types";

export const issueWebSocketTicket = async (
  options: ApiCallOptions = {},
): Promise<ApiResp<WebSocketTicket>> =>
  callApi<WebSocketTicket>("notifications/ws-ticket/", {
    method: "POST",
    ...options,
  });
