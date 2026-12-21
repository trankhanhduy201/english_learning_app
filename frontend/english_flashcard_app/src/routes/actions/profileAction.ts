import store from "../../stores/store";
import type { ActionFunctionArgs } from "react-router-dom";
import { updateProfileThunk } from "../../stores/actions/userAction";
import { blobToBase64 } from "../../commons/images";
import { validateUpdateProfile } from "../../validations/profileValidation";
import type {
  UpdateProfileRequest,
  UserProfile,
} from "../../types";
import type { ActionResult } from "../../types/routes";
import { isErrorResult } from "../../utils/commons";

export const updateProfile = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult<UserProfile>> => {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const { validatedData, errors } = await validateUpdateProfile(data);
  if (errors) {
    return {
      status: "error",
      errors,
    };
  }

  if (!validatedData) {
    throw new Error("Profile validation returned no data");
  }

  try {
    const { 
      avatar_remove: removeAvatar, 
      avatar,
      ...profileFields 
    } = validatedData;

    const profileData: UpdateProfileRequest = {
      first_name: profileFields.first_name,
      last_name: profileFields.last_name,
      email: profileFields.email,
      ...(
        profileFields.bio !== undefined 
          ? { bio: profileFields.bio } 
          : {}
      ),
    };

    if (removeAvatar) {
      profileData.avatar = null;
    } else if (avatar instanceof File) {
      const encodedAvatar = await blobToBase64(avatar);
      if (typeof encodedAvatar !== "string") {
        throw new Error("Avatar could not be encoded");
      }
      profileData.avatar = encodedAvatar;
    } else if (avatar === null) {
      profileData.avatar = null;
    }

    return await store.dispatch(
      updateProfileThunk({ data: profileData }),
    ).unwrap();
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};
