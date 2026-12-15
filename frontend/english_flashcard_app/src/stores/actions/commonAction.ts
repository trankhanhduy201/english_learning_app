import { createAsyncThunk } from "@reduxjs/toolkit";
import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import * as alertConfig from "../../configs/alertConfig";
import { setAlert } from "../slices/alertSlice";
import type { ApiErrors, TErrorResult } from "../../types";

export type AppDispatch = ThunkDispatch<unknown, unknown, UnknownAction>;

export interface ThunkApi<TReject = TErrorResult<ApiErrors>> {
  dispatch: AppDispatch;
  rejectWithValue: (value: TReject) => never;
}

export const dispatchSuccessAlert = (
  dispatch: AppDispatch | null,
  message: string,
): void => {
  dispatch?.(
    setAlert({
      type: alertConfig.SUCCESS_TYPE,
      message,
    }),
  );
};

export const rejectWithErrorValue = <TReject extends TErrorResult<ApiErrors>>(
  dispatch: AppDispatch | null,
  rejectWithValue: (value: TReject) => never,
  errors: ApiErrors,
  message: string = "",
): never => {
  dispatch?.(
    setAlert({
      type: alertConfig.ERROR_TYPE,
      message: message || "There was something wrong",
    }),
  );

  return rejectWithValue({
    status: "error",
    errors,
  } as TReject) as never;
};

export const createThunkWithCallback = <
  TArg,
  TResult,
  TReject extends TErrorResult<ApiErrors> = TErrorResult<ApiErrors>,
>(
  type: string,
  callback: (
    args: TArg,
    thunkAPI: ThunkApi<TReject>,
  ) => Promise<TResult>,
) => createAsyncThunk<
  TResult,
  TArg,
  { rejectValue: TReject; state: unknown }
>(
  type,
  async (args, thunkAPI) => {
    try {
      return await callback(args, {
        dispatch: thunkAPI.dispatch,
        rejectWithValue: thunkAPI.rejectWithValue as (value: TReject) => never,
      });
    } catch (error: unknown) {
      console.error(error);
      const message = error instanceof Error ? error.message : "An error occurred";
      return thunkAPI.rejectWithValue({
        status: "error",
        errors: [message],
      } as TReject);
    }
  },
);
