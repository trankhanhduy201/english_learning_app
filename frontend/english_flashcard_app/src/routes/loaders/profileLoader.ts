import store from "../../stores/store";
import type { LoaderFunctionArgs } from "react-router-dom";
import { getProfileThunk } from "../../stores/actions/userAction";
import type { UserProfile } from "../../types";

export const getProfile = async (
  _args: LoaderFunctionArgs,
): Promise<{ profileData: Promise<UserProfile> }> => {
  try {
    const profileData = store
      .dispatch(getProfileThunk())
      .unwrap();

    return { profileData };
  } catch (error: unknown) {
    throw new Response("", { status: 400 });
  }
};
