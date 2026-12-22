import {
  WS_AUTH_CLOSE_CODE,
  WS_STATUS,
  WS_WORKER_COMMAND,
  WS_WORKER_EVENT,
} from "../constants/notificationSocket";

interface WorkerCommandMessage {
  type: string;
  payload?: unknown;
}

type SharedWorkerContext = typeof self & {
  onconnect: ((event: MessageEvent<unknown>) => void) | null;
};

const ports = new Set<MessagePort>();
let socket: WebSocket | null = null;
let sockUrl: string | null = null;

const emit = (type: string, payload: unknown): void => {
  ports.forEach((port) => {
    port.postMessage({ type, payload });
  });
};

const closeSocket = (): void => {
  if (!socket) return;

  socket.onopen = null;
  socket.onmessage = null;
  socket.onerror = null;
  socket.onclose = null;
  socket.close();
  socket = null;
  sockUrl = null;
};

const connectSocket = (url: unknown): void => {
  if (typeof url !== "string" || !url) return;

  if (
    socket
    && sockUrl === url
    && socket.readyState === WebSocket.OPEN
  ) {
    return;
  }

  if (
    socket
    && sockUrl === url
    && socket.readyState === WebSocket.CONNECTING
  ) {
    return;
  }

  closeSocket();
  sockUrl = url;
  socket = new WebSocket(url);

  socket.onopen = () => {
    emit(WS_WORKER_EVENT.STATUS, WS_STATUS.CONNECTED);
  };

  socket.onmessage = (event: MessageEvent<string>) => {
    try {
      emit(WS_WORKER_EVENT.MESSAGE, JSON.parse(event.data));
    } catch {
      emit(WS_WORKER_EVENT.MESSAGE, event.data);
    }
  };

  socket.onerror = () => {
    emit(WS_WORKER_EVENT.STATUS, WS_STATUS.ERROR);
  };

  socket.onclose = (event: CloseEvent) => {
    if (event.code === WS_AUTH_CLOSE_CODE) {
      emit(WS_WORKER_EVENT.STATUS, WS_STATUS.AUTH_ERROR);
    }
    socket = null;
    sockUrl = null;
    emit(WS_WORKER_EVENT.STATUS, WS_STATUS.DISCONNECTED);
  };
};

const isWorkerCommandMessage = (
  value: unknown,
): value is WorkerCommandMessage =>
  typeof value === "object"
  && value !== null
  && "type" in value
  && typeof value.type === "string";

const sharedWorker = self as SharedWorkerContext;

sharedWorker.onconnect = (event) => {
  const port = event.ports[0];
  if (!port) return;

  ports.add(port);

  if (socket) {
    port.postMessage({
      type: WS_WORKER_EVENT.STATUS,
      payload: socket.readyState === WebSocket.OPEN
        ? WS_STATUS.CONNECTED
        : WS_STATUS.CONNECTING,
    });
  }

  port.onmessage = (messageEvent: MessageEvent<unknown>) => {
    const message = messageEvent.data;
    if (!isWorkerCommandMessage(message)) return;

    switch (message.type) {
      case WS_WORKER_COMMAND.CONNECT:
        connectSocket(message.payload);
        break;
      case WS_WORKER_COMMAND.DISCONNECT:
        closeSocket();
        emit(WS_WORKER_EVENT.STATUS, WS_STATUS.DISCONNECTED);
        break;
      case WS_WORKER_COMMAND.PING:
        port.postMessage({
          type: WS_WORKER_EVENT.PONG,
          payload: Date.now(),
        });
        break;
      default:
        break;
    }
  };
};
