import { memo } from "react";

interface LoadingSpinnerProps {
  type?: "border" | "grow";
  color?: string;
  size?: "sm" | "lg" | "";
}

const LoadingSpinner = memo(
  ({
    type = "border",
    color = "primary",
    size = "",
  }: LoadingSpinnerProps) => {
    return (
      <div
        className={`spinner-${type} text-${color} spinner-${type}-${size}`}
        role="status"
      >
        <span className="visually-hidden">Loading...</span>
      </div>
    );
  },
);

export default LoadingSpinner;
