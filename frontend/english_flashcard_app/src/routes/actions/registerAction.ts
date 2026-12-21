import store from "../../stores/store";
import type { ActionFunctionArgs } from "react-router-dom";
import { registerThunk } from "../../stores/actions/authAction";
import type { RegisteredUser } from "../../types";
import type { ActionResult } from "../../types/routes";
import { validateRegister } from "../../validations/registerValidation";
import { isErrorResult } from "../../utils/commons";

export const register = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult<RegisteredUser>> => {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const { validatedData, errors } = await validateRegister(data);
  if (errors) {
    return {
      status: "error",
      errors,
    };
  }
  
  if (!validatedData) {
    throw new Error("Registration validation returned no data");
  }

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
