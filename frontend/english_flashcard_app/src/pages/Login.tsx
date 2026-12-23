import { Link, useFetcher } from "react-router-dom";
import FieldErrors from "../components/FieldErrors";
import type { login } from "../routes/actions/loginAction";
import type { RouteData } from "../types";
import {
  getErrorFields,
  getErrorMessages,
  isErrorResult,
} from "../utils";

const Login = () => {
  const loginFetcher = useFetcher<RouteData<ReturnType<typeof login>>>();
  const apiErrors = getErrorFields(loginFetcher.data);

  const isSubmitting = loginFetcher.state === "submitting";
  const hasErrors = isErrorResult(loginFetcher.data);

  return (
    <div className="d-flex align-items-center justify-content-center vh-100">
      <div className="card shadow p-4" style={{ width: "24rem" }}>
        <h3 className="text-center mb-4">Login</h3>
        {hasErrors && (
          <div className="alert alert-danger text-center">
            Login failed. Please try again.
          </div>
        )}
        <loginFetcher.Form action={"/login"} method={"post"}>
          <fieldset disabled={isSubmitting} aria-busy={isSubmitting}>
            <div className="mb-3">
              <label htmlFor="username" className="form-label">
                User name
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
            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                className="form-control"
                name="password"
                placeholder="Enter your password"
              />
              <FieldErrors
                errors={getErrorMessages(apiErrors?.password)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </button>
          </fieldset>
        </loginFetcher.Form>
        <div className="mt-3 text-center">
          <a href="/forgot-password" className="text-decoration-none">
            Forgot Password?
          </a>
        </div>
        <div className="mt-2 text-center">
          <span className="me-1">Don’t have an account?</span>
          <Link to="/register" className="text-decoration-none">
            Register
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
