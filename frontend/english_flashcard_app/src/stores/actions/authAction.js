import { createThunkWithCallback, rejectWithErrorValue, dispatchSuccessAlert } from "./commonAction";
import { getToken as getTokenApi, registerUser as registerUserApi } from "../../services/authApi";
import { getAuthManager } from "auth";
import { revokeTokensThunk } from "./tokenAction";
import { clearNotifications, disconnectNotificationSocket } from "../slices/notificationSlice";
import { clearUser, setUser } from "../slices/userSlice";

export const loginThunk = createThunkWithCallback(
  "auth/login",
  async ({ username, password }, { dispatch, rejectWithValue }) => {
    const response = await getTokenApi(username, password);
    if (response.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }

    const authManager = getAuthManager();
    const userInfo = await authManager.login(
      response.data?.access,
      response.data?.refresh_token_key,
    );

    if (!userInfo) {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors,
        "Invalid user info",
      );
    }

    dispatch(setUser(userInfo));
    dispatchSuccessAlert(dispatch, `Hi ${userInfo?.full_name}, wellcome back!`);
    return response.data;
  },
);

export const logoutThunk = createThunkWithCallback(
  "auth/logout",
  async ({ revokeTokenPermanent }, { dispatch }) => {
    const authManager = getAuthManager();
    await dispatch(
      revokeTokensThunk({ permanent: revokeTokenPermanent })
    ).unwrap();

    dispatch(clearUser());
    dispatch(clearNotifications());
    dispatch(disconnectNotificationSocket());
    await authManager.logout();
    return {
      status: 'success',
    };
  },
);

export const registerThunk = createThunkWithCallback(
  "auth/register",
  async ({ data }, { dispatch, rejectWithValue }) => {
    const response = await registerUserApi(data);
    if (response.status === "error") {
      return rejectWithErrorValue(dispatch, rejectWithValue, response.errors);
    }

    dispatchSuccessAlert(dispatch, "Account created successfully");
    return response.data;
  },
);
