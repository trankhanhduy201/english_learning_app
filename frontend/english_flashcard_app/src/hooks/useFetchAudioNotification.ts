import { useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  notificationTypes,
  SUCCESS_TYPE,
} from "../constants";
import { setAlert } from "../stores/slices/alertSlice";
import {
  markLastSocketMessageAsReceived,
} from "../stores/slices/notificationSlice";
import type { AppDispatch, RootState } from "../stores/store";

const isAudioData = (value: unknown): value is Record<string, string> =>
  typeof value === "object"
  && value !== null
  && !Array.isArray(value)
  && Object.values(value).every(
    (audio) => typeof audio === "string",
  );

const useFetchAudioNotification = () => {
  const dispatch = useDispatch<AppDispatch>();
  const lastSocketMessage = useSelector(
    (state: RootState) => state.notifications.lastSocketMessage,
  );

  const shouldReceiveMessage = useCallback(
    () =>
      lastSocketMessage?.status === "pending"
      && lastSocketMessage?.type
        === notificationTypes.GENERATING_VOCAB_AUDIO_NOTIFY,
    [lastSocketMessage],
  );

  const audioDatas = useMemo<Record<string, string> | null>(() => {
    if (!shouldReceiveMessage()) return null;

    try {
      const rawData = lastSocketMessage?.data;
      if (!rawData) return null;

      const parsedData =
        typeof rawData === "string" ? JSON.parse(rawData) : rawData;
      return isAudioData(parsedData) ? parsedData : null;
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
