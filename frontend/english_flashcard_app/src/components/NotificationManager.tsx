import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchNotifications } from "../stores/actions/notificationAction";
import {
  connectNotificationSocket,
  disconnectNotificationSocket,
} from "../stores/slices/notificationSlice";
import type { AppDispatch, RootState } from "../stores/store";

const NotificationManager = () => {
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.user ?? {});
  const userId = currentUser?.id ?? currentUser?.user_id ?? null;

  useEffect(() => {
    if (!userId) {
      dispatch(disconnectNotificationSocket());
      return undefined;
    }

    dispatch(connectNotificationSocket());
    dispatch(fetchNotifications());

    return () => {
      dispatch(disconnectNotificationSocket());
    };
  }, [dispatch, userId]);

  return null;
};

export default NotificationManager;
