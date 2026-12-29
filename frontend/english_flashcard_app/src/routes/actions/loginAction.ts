import { redirect } from "react-router-dom";
import type { ActionFunctionArgs } from "react-router-dom";
import { loginThunk, logoutThunk } from "../../stores/actions/authAction";
import store from "../../stores/store";
import type { ActionResult } from "../../types";
import { isErrorResult } from "../../utils";
import { validateLogin, validateRawData } from "../../validations";

export const login = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult> => {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const validatedData = await validateRawData(data, validateLogin);
  if (isErrorResult(validatedData)) return validatedData;

  try {
    await store.dispatch(
      loginThunk({ data: validatedData }),
    ).unwrap();

    return redirect("/dashboard");
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};

export const logout = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult> => {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);
  const revokeTokenPermanent = Boolean(Number(data?.revoke_tokens ?? 0));

  try {
    await store.dispatch(
      logoutThunk({ revokeTokenPermanent }),
    ).unwrap();
    return redirect("/login");
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};
