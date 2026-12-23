import { useRef } from "react";
import { RouterProvider } from "react-router-dom";
import LoadingOverlay from "./components/LoadingOverlay";
import useCheckAuth from "./hooks/useCheckAuth";
import { createAppRouter } from "./routes/route";
import "./App.css";

const App = () => {
  const router = useRef<ReturnType<typeof createAppRouter> | null>(null);
  const { isLogged } = useCheckAuth({
    hasCheckExpired: false,
  });

  if (isLogged === null) {
    return <LoadingOverlay />;
  }

  const pathname = window.location.pathname;
  const noAuthRoutes = ["/login", "/register"];
  const isNoAuthRoute = noAuthRoutes.includes(pathname);

  let targetPath = pathname;

  if (isLogged === false && !isNoAuthRoute) {
    targetPath = "/login";
  }

  if (isLogged === true && isNoAuthRoute) {
    targetPath = "/dashboard";
  }

  if (targetPath !== pathname) {
    window.history.replaceState({}, "", targetPath);
  }

  if (!router.current) {
    router.current = createAppRouter();
  }

  return <RouterProvider router={router.current} />;
};

export default App;
