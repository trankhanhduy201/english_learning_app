import store from "../../stores/store";
import { registerThunk } from "../../stores/actions/authAction";
import { validateRegister } from "../../validations/registerValidation";

export const register = async ({ request }) => {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const { validatedData, errors } = await validateRegister(data);
  if (errors) {
    return {
      status: "error",
      errors,
    };
  }

  try {
    return await store
      .dispatch(
        registerThunk({ data: validatedData }),
      )
      .unwrap();
  } catch (err) {
    return err;
  }
};
