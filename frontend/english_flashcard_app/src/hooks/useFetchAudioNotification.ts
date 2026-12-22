import { useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { SUCCESS_TYPE } from "../constants/alerts";
import { GENERATING_VOCAB_AUDIO_NOTIFY } from "../constants/notificationTypes";
import { setAlert } from "../stores/slices/alertSlice";
import {
  markLastSocketMessageAsReceived,
} from "../stores/slices/notificationSlice";
import type { AppDispatch, RootState } from "../stores/store";

const useFetchAudioNotification = () => {
  const dispatch = useDispatch<AppDispatch>();
  const lastSocketMessage = useSelector(
    (state: RootState) => state.notifications.lastSocketMessage,
  );

  const shouldReceiveMessage = useCallback(
    () =>
      lastSocketMessage?.status === "pending"
      && lastSocketMessage?.type === GENERATING_VOCAB_AUDIO_NOTIFY,
    [lastSocketMessage],
  );

  const audioDatas = useMemo<Record<string, unknown> | null>(() => {
    if (!shouldReceiveMessage()) return null;

    try {
      const rawData = lastSocketMessage?.data;
      if (!rawData) return null;

      const parsedData =
        typeof rawData === "string" ? JSON.parse(rawData) : rawData;
      return typeof parsedData === "object" && parsedData !== null
        ? parsedData as Record<string, unknown>
        : null;
    } catch (error) {
      console.error("Error parsing audio notification payload:", error);
      return null;
    }
  }, [lastSocketMessage, shouldReceiveMessage]);

  useEffect(() => {
    if (!audioDatas || !shouldReceiveMessage() || !lastSocketMessage) return;

    dispatch(
      setAlert({
        type: SUCCESS_TYPE,
        message: "The audios have been generated successfully.",
      }),
    );
    dispatch(
      markLastSocketMessageAsReceived({
        id: lastSocketMessage.message_id,
      }),
    );
  }, [audioDatas, dispatch, lastSocketMessage, shouldReceiveMessage]);

  return { audioDatas };
};

export default useFetchAudioNotification;
