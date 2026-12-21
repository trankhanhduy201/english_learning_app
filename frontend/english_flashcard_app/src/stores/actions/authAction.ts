import {
  createThunkWithCallback,
  rejectWithErrorValue,
  dispatchSuccessAlert,
} from "./commonAction";
import { getToken as getTokenApi, registerUser as registerUserApi } from "../../services/authApi";
import { getAuthManager } from "auth";
import { revokeTokensThunk } from "./tokenAction";
import { clearNotifications, disconnectNotificationSocket } from "../slices/notificationSlice";
import { clearUser, setUser } from "../slices/userSlice";
import type {
  AccessToken,
  ErrorResult,
  ApiErrors,
  RegisteredUser,
  SuccessResult,
} from "../../types";
import type {
  LoginThunkArgs,
  LogoutThunkArgs,
  RegisterThunkArgs,
} from "../../types/redux/thunks";

export const loginThunk = createThunkWithCallback<
  LoginThunkArgs,
  AccessToken,
  ErrorResult<ApiErrors>
>(
  "auth/login",
  async ({ data }, { dispatch, rejectWithValue }) => {
    const response = await getTokenApi(data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    if (!response.data) {
      throw new Error("Login response has no data");
    }

    const authManager = getAuthManager();
    const userInfo = await authManager.login(
      response.data.access,
      response.data.refresh_token_key,
    );

    if (!userInfo) {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
        "Invalid user info",
      );
    }

    dispatch(setUser(userInfo));
    dispatchSuccessAlert(dispatch, `Hi ${userInfo.full_name}, welcome back!`);
    return response.data;
  },
);

export const logoutThunk = createThunkWithCallback<
  LogoutThunkArgs,
  SuccessResult,
  ErrorResult<ApiErrors>
>(
  "auth/logout",
  async ({ revokeTokenPermanent }, { dispatch }) => {
    const authManager = getAuthManager();
    await dispatch(revokeTokensThunk({ permanent: revokeTokenPermanent })).unwrap();

    dispatch(clearUser());
    dispatch(clearNotifications());
    dispatch(disconnectNotificationSocket());
    await authManager.logout();
    return { status: "success" };
  },
);

export const registerThunk = createThunkWithCallback<
  RegisterThunkArgs,
  RegisteredUser,
  ErrorResult<ApiErrors>
>(
  "auth/register",
  async ({ data }, { dispatch, rejectWithValue }) => {
    const response = await registerUserApi(data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }

    if (!response.data) {
      throw new Error("Registration response has no data");
    }

    dispatchSuccessAlert(dispatch, "Account created successfully");
    return response.data;
  },
);
