import { memo } from "react";
import LoadingSpinner from "./LoadingSpinner";

interface LoadingOverlayProps {
  position?: "fixed" | "absolute";
  background?: "dark" | "white";
}

const LoadingOverlay = memo(({
  position = "fixed",
  background = "dark",
}: LoadingOverlayProps) => {
  return (
    <div
      className={`position-${position} top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center bg-${background} bg-opacity-75`}
      style={{ zIndex: 1050 }}
    >
      <LoadingSpinner />
    </div>
  );
});

export default LoadingOverlay;
