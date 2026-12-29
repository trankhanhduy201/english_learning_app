import { useEffect, useRef } from "react";
import { Link, useFetcher } from "react-router-dom";
import FieldErrors from "../components/FieldErrors";
import type { register } from "../routes/actions/registerAction";
import type { RouteData } from "../types";
import {
  getErrorFields,
  getErrorMessages,
  isErrorResult,
} from "../utils";

const Register = () => {
  const registerFetcher = useFetcher<RouteData<ReturnType<typeof register>>>();
  const formRef = useRef<HTMLFormElement>(null);
  const apiErrors = getErrorFields(registerFetcher.data);

  const isSubmitting = registerFetcher.state === "submitting";
  const isSuccess = (
    registerFetcher.state === "idle" &&
    registerFetcher.data &&
    !isErrorResult(registerFetcher.data)
  );

  useEffect(() => {
    if (isSuccess) {
      formRef.current?.reset();
    }
  }, [isSuccess]);

  return (
    <div className="d-flex align-items-center justify-content-center vh-100">
      <div className="card shadow p-4" style={{ width: "28rem" }}>
        <h3 className="text-center mb-4">Register</h3>

        {isSuccess && (
          <div className="alert alert-success text-center">
            Account created. You can now <Link to="/login">login</Link>.
          </div>
        )}

        {isErrorResult(registerFetcher.data) && (
          <div className="alert alert-danger text-center">
            Registeration failed. Please try again.
          </div>
        )}

        <registerFetcher.Form ref={formRef} action="/register" method="post">
          <fieldset disabled={isSubmitting} aria-busy={isSubmitting}>
            <div className="mb-3">
              <label htmlFor="username" className="form-label">
                Username
              </label>
              <input
                type="text"
                className="form-control"
                name="username"
                placeholder="Enter your username"
              />
              <FieldErrors
                errors={getErrorMessages(apiErrors?.username)}
              />
            </div>

            <div className="row">
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="firstname" className="form-label">
                  First name
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="first_name"
                  placeholder="First name"
                />
                <FieldErrors
                  errors={getErrorMessages(apiErrors?.first_name)}
                />
              </div>
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="lastname" className="form-label">
                  Last name
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="last_name"
                  placeholder="Last name"
                />
                <FieldErrors
                  errors={getErrorMessages(apiErrors?.last_name)}
                />
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                className="form-control"
                name="password"
                placeholder="Create a password"
              />
              <FieldErrors
                errors={getErrorMessages(apiErrors?.password)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="re_password" className="form-label">
                Re-password
              </label>
              <input
                type="password"
                className="form-control"
                name="re_password"
                placeholder="Repeat your password"
              />
              <FieldErrors
                errors={getErrorMessages(apiErrors?.re_password)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>
          </fieldset>
        </registerFetcher.Form>

        <div className="mt-3 text-center">
          <span className="me-1">Already have an account?</span>
          <Link to="/login" className="text-decoration-none">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
