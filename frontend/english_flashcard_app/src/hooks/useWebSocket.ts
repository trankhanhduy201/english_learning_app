import { useEffect, useRef } from "react";

const useWebSocket = (
  url: string | null | undefined,
  onMessage?: (message: unknown) => void,
): WebSocket | null => {
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!url) {
      console.warn("WebSocket URL is not provided");
      return;
    }

    const ws = new WebSocket(url);
    socketRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connection established");
    };

    ws.onmessage = (event: MessageEvent<string>) => {
      const message: unknown = JSON.parse(event.data);
      console.log(message);
      if (message && onMessage) {
        onMessage(message);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error", error);
    };

    ws.onclose = () => {
      console.log("WebSocket closed");
    };

    return () => {
      ws.close();
    };
  }, [url, onMessage]);

  return socketRef.current;
};

export default useWebSocket;
