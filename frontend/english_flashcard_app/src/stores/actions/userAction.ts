import * as userApi from "../../services/userApi";
import {
  createThunkWithCallback,
  dispatchSuccessAlert,
  rejectWithErrorValue,
} from "./commonAction";
import { setUser } from "../slices/userSlice";
import { getAuthManager } from "auth";
import type {
  ApiErrors,
  TErrorResult,
  UserProfile,
} from "../../types";
import type { UpdateProfileThunkArgs } from "../../types/redux/thunks";

export const getProfileThunk = createThunkWithCallback<
  void,
  UserProfile,
  TErrorResult<ApiErrors>
>(
  "user/profile/get",
  async (_, { dispatch, rejectWithValue }) => {
    const response = await userApi.getProfile();
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }

    const user = response.data;
    if (!user) {
      throw new Error("Profile response has no data");
    }
    dispatch(setUser(user));

    const authManager = getAuthManager();
    await authManager.getUserManager().setUser(user);
    return user;
  },
);

export const updateProfileThunk = createThunkWithCallback<
  UpdateProfileThunkArgs,
  UserProfile,
  TErrorResult<ApiErrors>
>(
  "user/profile/update",
  async ({ data }, { dispatch, rejectWithValue }) => {
    const response = await userApi.updateProfile(data);
    if (response.status === "error") {
      return rejectWithErrorValue(
        dispatch,
        rejectWithValue,
        response.errors ?? [],
      );
    }

    const updatedUser = response.data;
    if (!updatedUser) {
      throw new Error("Profile update response has no data");
    }
    dispatch(setUser(updatedUser));

    const authManager = getAuthManager();
    await authManager.getUserManager().setUser(updatedUser);

    dispatchSuccessAlert(dispatch, "Profile updated successfully");
    return updatedUser;
  },
);
