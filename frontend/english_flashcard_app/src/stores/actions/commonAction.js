import { createAsyncThunk } from "@reduxjs/toolkit";
import * as alertConfig from "../../configs/alertConfig";
import { setAlert } from "../slices/alertSlice";

export const dispatchSuccessAlert = (dispatch, message) => {
  dispatch(
    setAlert({
      type: alertConfig.SUCCESS_TYPE,
      message,
    }),
  );
};

export const rejectWithErrorValue = (
  dispatch,
  rejectWithValue,
  errors,
  message = "",
) => {
  if (dispatch) {
    dispatch(
      setAlert({
        type: alertConfig.ERROR_TYPE,
        message: message || "There was something wrong",
      }),
    );
  }
  return rejectWithValue({
    status: "error",
    errors
  });
};

export const createThunkWithCallback = (type, callback) =>
  createAsyncThunk(type, async (args, thunkAPI) => {
    try {
      return await callback(args, thunkAPI);
    } catch (err) {
      console.error(err);
      const { dispatch, rejectWithValue } = thunkAPI;
      return rejectWithErrorValue(dispatch, rejectWithValue, [err.message]);
    }
  });
