import { memo, Suspense } from "react";
import { Await, useFetcher, useLoaderData } from "react-router-dom";
import LoadingOverlay from "../components/LoadingOverlay";
import FieldErrors from "../components/FieldErrors";
import UploadImageInput from "../components/UploadImageInput";
import type { updateProfile } from "../routes/actions/profileAction";
import type { getProfile } from "../routes/loaders/profileLoader";
import type { RouteData } from "../types";
import {
  getErrorFields,
  getErrorMessages,
  isErrorResult,
} from "../utils";

const Profile = memo(() => {
  const { profileData } =
    useLoaderData<RouteData<ReturnType<typeof getProfile>>>();
  const profileFetcher =
    useFetcher<RouteData<ReturnType<typeof updateProfile>>>();
  const actionErrors = getErrorFields(profileFetcher.data);
  const updatedProfile = isErrorResult(profileFetcher.data)
    ? undefined
    : profileFetcher.data;

  const isSubmitting = profileFetcher.state === "submitting";

  return (
    <div className="row">
      <div className="col-lg-12 text-start mb-4">
        <div className="d-flex align-item-center">
          <h2>Profile</h2>
        </div>
        <hr />

        <Suspense
          fallback={
            <>
              <LoadingOverlay />
            </>
          }
        >
          <Await resolve={profileData}>
            {(profile) => (
              (() => {
                const resolvedUser = updatedProfile ?? profile;

                return (
                  <profileFetcher.Form
                    method="post"
                    action="/profile"
                    encType="multipart/form-data"
                  >
                    <input type="hidden" name="_not_revalidate" defaultValue={"1"} />
                    <fieldset disabled={isSubmitting} aria-busy={isSubmitting}>
                      <div className="row">
                        <div className="mb-3 col-md-12">
                          <label className="form-label">Avatar</label>
                          <UploadImageInput
                            name="avatar"
                            imageUrl={resolvedUser?.avatar ?? null}
                            shape="circle"
                            disabled={isSubmitting}
                          />
                          {actionErrors?.avatar && (
                            <FieldErrors
                              errors={getErrorMessages(actionErrors.avatar)}
                            />
                          )}
                        </div>
                      </div>

                      <div className="row">
                        <div className="mb-3 col-lg-6">
                          <label className="form-label">Username</label>
                          <input
                            type="text"
                            className="form-control"
                            name="username"
                            defaultValue={resolvedUser?.username ?? ""}
                            disabled={1}
                          />
                        </div>
                        <div className="mb-3 col-lg-6">
                          <label className="form-label">
                            Email <span className="text-danger">*</span>
                          </label>
                          <input
                            type="email"
                            className="form-control"
                            name="email"
                            defaultValue={resolvedUser?.email ?? ""}
                            placeholder="Email..."
                          />
                          {actionErrors?.email && (
                            <FieldErrors
                              errors={getErrorMessages(actionErrors.email)}
                            />
                          )}
                        </div>
                      </div>

                      <div className="row">
                        <div className="mb-3 col-lg-6">
                          <label className="form-label">
                            First name <span className="text-danger">*</span>
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            name="first_name"
                            defaultValue={resolvedUser?.first_name ?? ""}
                            placeholder="First name..."
                          />
                          {actionErrors?.first_name && (
                            <FieldErrors
                              errors={getErrorMessages(actionErrors.first_name)}
                            />
                          )}
                        </div>
                        <div className="mb-3 col-lg-6">
                          <label className="form-label">
                            Last name <span className="text-danger">*</span>
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            name="last_name"
                            defaultValue={resolvedUser?.last_name ?? ""}
                            placeholder="Last name..."
                          />
                          {actionErrors?.last_name && (
                            <FieldErrors
                              errors={getErrorMessages(actionErrors.last_name)}
                            />
                          )}
                        </div>
                      </div>

                      <div className="row">
                        <div className="mb-3 col-lg-12">
                          <label className="form-label">About me</label>
                          <textarea
                            className="form-control"
                            name="bio"
                            defaultValue={resolvedUser?.bio ?? ""}
                            placeholder="Write something about yourself..."
                            rows={4}
                          />
                          {actionErrors?.bio && (
                            <FieldErrors
                              errors={getErrorMessages(actionErrors.bio)}
                            />
                          )}
                        </div>
                      </div>
                    </fieldset>

                    <div className="d-flex justify-content-end mt-2">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isSubmitting}
                      >
                        <i className="bi bi-pencil-square text-white"></i>{" "}
                        {isSubmitting ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </profileFetcher.Form>
                );
              })()
            )}
          </Await>
        </Suspense>
      </div>
    </div>
  );
});

export default Profile;
