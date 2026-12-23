import { render } from "@testing-library/react";
import App from "./App";

jest.mock("./hooks/useCheckAuth", () => ({
  __esModule: true,
  default: () => ({ isLogged: null }),
}));

test("shows a loading overlay while checking authentication", () => {
  const { container } = render(<App />);
  expect(container.querySelector(".position-fixed")).toBeInTheDocument();
});
