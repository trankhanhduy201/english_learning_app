import type { Middleware, ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import type { StoreState } from "../../types/redux/slices";
import * as jwtUtils from "../../commons/jwt";
import { getAuthManager } from "auth";
import { clearUser } from "../slices/userSlice";
import { clearNotifications } from "../slices/notificationSlice";
import { refreshTokenThunk } from "../actions/tokenAction";

const isExecuteMiddleware = (actionType: string): boolean =>
  ["topics", "topic", "vocab"].some((value) => actionType.includes(value));

export const verifyTokenMiddleware: Middleware<
  {},
  StoreState,
  ThunkDispatch<StoreState, unknown, UnknownAction>
> = (store) =>
  (next) =>
  async (action: UnknownAction) => {
    if (!isExecuteMiddleware(action.type)) {
      return next(action);
    }

    const tokenManager = getAuthManager().getTokenManager();
    const token = await tokenManager.getAccessToken();

    if (token && !jwtUtils.checkTokenExpired(token)) {
      return next(action);
    }

    const refreshTokenKey = await tokenManager.getRefreshTokenKey();
    if (!refreshTokenKey) {
      console.warn("No token found. Blocked action:", action);
      store.dispatch(clearUser());
      store.dispatch(clearNotifications());
      return;
    }

    console.warn("Need to dispatch refresh token thunk. Blocked action:", action);
    store.dispatch(
      refreshTokenThunk({
        originalAction: action,
      }),
    );
  };

export default verifyTokenMiddleware;
