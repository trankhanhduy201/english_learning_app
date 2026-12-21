import { redirect } from "react-router-dom";
import type { ActionFunctionArgs } from "react-router-dom";
import { loginThunk, logoutThunk } from "../../stores/actions/authAction";
import store from "../../stores/store";
import type { ActionResult } from "../../types/routes";
import { isErrorResult } from "../../utils/commons";
import { validateLogin } from "../../validations/loginValidation";

export const login = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult> => {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const { validatedData, errors } = await validateLogin(data);
  if (errors) {
    return {
      status: "error",
      errors,
    };
  }
  
  if (!validatedData) {
    throw new Error("Login validation returned no data");
  }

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
