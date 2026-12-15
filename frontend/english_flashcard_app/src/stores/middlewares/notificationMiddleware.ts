import type {
  Middleware,
  MiddlewareAPI,
  ThunkDispatch,
  UnknownAction,
} from "@reduxjs/toolkit";
import throttle from "lodash/throttle";
import { WS_BASE_URL } from "../../configs/apiConfig";
import {
  WS_CONNECT_THROTTLE_INTERVAL_MS,
  WS_ERROR,
  WS_STATUS,
  WS_WORKER_COMMAND,
  WS_WORKER_EVENT,
} from "../../configs/notificationSocketConfig";
import { issueWebSocketTicket } from "../../services/wsTicketApi";
import { fetchNotifications } from "../actions/notificationAction";
import {
  appendNotification,
  connectNotificationSocket,
  disconnectNotificationSocket,
  setWebSocketStatus,
} from "../slices/notificationSlice";
import type { StoreState } from "../../types/redux/slices";

type NotificationStore = MiddlewareAPI<
  ThunkDispatch<StoreState, unknown, UnknownAction>,
  StoreState
>;

interface WorkerMessage {
  type?: string;
  payload?: unknown;
}

interface NotificationWorker {
  port: {
    start: () => void;
    postMessage: (message: { type: string; payload?: unknown }) => void;
    onmessage: ((event: MessageEvent<WorkerMessage>) => void) | null;
  };
}

let worker: NotificationWorker | null = null;
let lastConnectedUserId: number | null = null;

const setSocketStatus = (
  store: NotificationStore,
  status: string,
): void => {
  store.dispatch(setWebSocketStatus(status));
};

const ensureWorker = (store: NotificationStore): NotificationWorker | null => {
  if (worker) return worker;
  if (typeof SharedWorker === "undefined") return null;

  const sharedWorker = new SharedWorker(
    new URL("../../workers/notificationSharedWorker.js", import.meta.url),
    { type: "module" },
  );
  sharedWorker.port.start();

  worker = sharedWorker;
  worker.port.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
    const actionType = data.type;
    const payload = data.payload;

    if (actionType === WS_WORKER_EVENT.STATUS) {
      const status = typeof payload === "string"
        ? payload
        : typeof payload === "object" && payload !== null && "state" in payload
          ? String(payload.state)
          : undefined;

      if (
        status === WS_STATUS.CONNECTED
        || status === WS_STATUS.DISCONNECTED
        || status === WS_STATUS.CONNECTING
        || status === WS_STATUS.ERROR
      ) {
        setSocketStatus(store, status);
      } else if (status === WS_STATUS.RATE_LIMITED) {
        setSocketStatus(store, WS_STATUS.RATE_LIMITED);
      } else if (status === WS_STATUS.AUTH_ERROR) {
        setSocketStatus(store, WS_STATUS.AUTH_ERROR);
        if (lastConnectedUserId) {
          throttledConnectWithTicket(store, lastConnectedUserId);
        }
      } else {
        setSocketStatus(store, status || WS_STATUS.DISCONNECTED);
      }
      return;
    }

    if (actionType === WS_WORKER_EVENT.MESSAGE) {
      if (typeof payload === "object" && payload !== null) {
        store.dispatch(appendNotification(payload));
      }
    }
  };

  return worker;
};

const buildSocketUrl = async (): Promise<string | null> => {
  const ticketResponse = await issueWebSocketTicket();
  if (ticketResponse.status === "error") {
    if (ticketResponse.code === 429) {
      throw new Error(WS_ERROR.TICKET_RATE_LIMITED);
    }
    if (ticketResponse.code === 401 || ticketResponse.code === 403) {
      throw new Error(WS_ERROR.TICKET_AUTH_FAILED);
    }
    return null;
  }

  const ticket = ticketResponse.data.ticket;
  const signature = ticketResponse.data.signature;
  if (!ticket || !signature) return null;

  const socketUrl = new URL(`${WS_BASE_URL}/ws/notify/${signature}`);
  socketUrl.searchParams.set("ticket", ticket);
  return socketUrl.toString();
};

const connectWithTicket = async (
  store: NotificationStore,
): Promise<boolean> => {
  const sharedWorker = ensureWorker(store);
  if (!sharedWorker) {
    setSocketStatus(store, WS_STATUS.UNSUPPORTED);
    return false;
  }

  let socketUrl: string | null = null;
  try {
    socketUrl = await buildSocketUrl();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "";
    if (message === WS_ERROR.TICKET_RATE_LIMITED) {
      setSocketStatus(store, WS_STATUS.RATE_LIMITED);
      return false;
    }
    if (message === WS_ERROR.TICKET_AUTH_FAILED) {
      setSocketStatus(store, WS_STATUS.AUTH_ERROR);
      return false;
    }
    throw error;
  }

  if (!socketUrl) {
    setSocketStatus(store, WS_STATUS.ERROR);
    return false;
  }

  setSocketStatus(store, WS_STATUS.CONNECTING);
  sharedWorker.port.postMessage({
    type: WS_WORKER_COMMAND.CONNECT,
    payload: socketUrl,
  });
  store.dispatch(fetchNotifications());
  return true;
};

const throttledConnectWithTicket = throttle(
  (store: NotificationStore, userId: number) => {
    connectWithTicket(store)
      .then((connected) => {
        if (connected) lastConnectedUserId = userId;
      })
      .catch(() => {
        setSocketStatus(store, WS_STATUS.ERROR);
      });
  },
  WS_CONNECT_THROTTLE_INTERVAL_MS,
  { leading: true, trailing: true },
);

export const notificationMiddleware: Middleware<
  {},
  StoreState,
  ThunkDispatch<StoreState, unknown, UnknownAction>
> = (store) =>
  (next) =>
  (action: UnknownAction) => {
    const result = next(action);

    if (action.type === connectNotificationSocket.type) {
      const userId = store.getState().user.id ?? null;
      const websocketStatus = store.getState().notifications.websocketStatus;

      if (
        !userId
        || (
          lastConnectedUserId === userId
          && (websocketStatus === WS_STATUS.CONNECTED || websocketStatus === WS_STATUS.CONNECTING)
        )
      ) {
        return result;
      }

      throttledConnectWithTicket(store, userId);
    }

    if (action.type === disconnectNotificationSocket.type) {
      lastConnectedUserId = null;
      throttledConnectWithTicket.cancel();

      if (worker) {
        worker.port.postMessage({ type: WS_WORKER_COMMAND.DISCONNECT });
      }

      setSocketStatus(store, WS_STATUS.DISCONNECTED);
    }

    return result;
  };

export default notificationMiddleware;
