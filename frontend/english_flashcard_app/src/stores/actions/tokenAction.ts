import { createThunkWithCallback, rejectWithErrorValue } from "./commonAction";
import { getAuthManager } from "auth";
import { revokeTokens } from "../../services/authApi";
import type {
  SuccessResult,
  Token,
} from "../../types";
import type { RefreshTokenThunkArgs, RevokeTokensThunkArgs } from "../../types/redux/thunks";

export const refreshTokenThunk = createThunkWithCallback<
  RefreshTokenThunkArgs,
  SuccessResult<{ accessToken: Token }>
>(
  "token/refresh",
  async ({ originalAction }, { dispatch }) => {
    const tokenManager = getAuthManager().getTokenManager();
    const accessToken = await tokenManager.refreshNewToken();
    if (accessToken === false) {
      throw new Error("Can not refresh new access token");
    }
    dispatch(originalAction);
    return {
      status: "success",
      data: { accessToken },
    };
  },
);

export const revokeTokensThunk = createThunkWithCallback<
  RevokeTokensThunkArgs,
  void
>(
  "tokens/revoke",
  async ({ permanent }, { dispatch, rejectWithValue }) => {
    const response = await revokeTokens({ permanent });
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }
    return;
  },
);
