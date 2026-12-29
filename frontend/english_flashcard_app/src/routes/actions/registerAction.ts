import store from "../../stores/store";
import type { ActionFunctionArgs } from "react-router-dom";
import { registerThunk } from "../../stores/actions/authAction";
import type { RegisteredUser } from "../../types";
import type { ActionResult } from "../../types";
import { isErrorResult } from "../../utils";
import { validateRawData, validateRegister } from "../../validations";

export const register = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult<RegisteredUser>> => {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const validatedData = await validateRawData(data, validateRegister);
  if (isErrorResult(validatedData)) return validatedData;

  try {
    return await store
      .dispatch(
        registerThunk({ data: validatedData }),
      )
      .unwrap();
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};
