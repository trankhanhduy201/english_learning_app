import store from "../../stores/store";
import type { ActionFunctionArgs } from "react-router-dom";
import { updateProfileThunk } from "../../stores/actions/userAction";
import { blobToBase64, isErrorResult } from "../../utils";
import { validateRawData, validateUpdateProfile } from "../../validations";
import type {
  UpdateProfileRequest,
  UserProfile,
} from "../../types";
import type { ActionResult } from "../../types";

export const updateProfile = async (
  { request }: ActionFunctionArgs,
): Promise<ActionResult<UserProfile>> => {
  const formData = await request.formData();
  const data = Object.fromEntries(formData);

  const validatedData = await validateRawData(data, validateUpdateProfile);
  if (isErrorResult(validatedData)) return validatedData;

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
    }

    return await store.dispatch(
      updateProfileThunk({ data: profileData }),
    ).unwrap();
  } catch (error: unknown) {
    if (isErrorResult(error)) return error;
    throw error;
  }
};
