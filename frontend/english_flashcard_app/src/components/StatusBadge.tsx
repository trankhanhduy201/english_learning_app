import { memo } from "react";

interface StatusBadgeProps {
  text?: React.ReactNode;
  tone?: "secondary" | "success" | "danger" | "warning" | "info" | "primary" | "light";
  uppercase?: boolean;
  className?: string;
}

const StatusBadge = memo(({
  text = "",
  tone = "secondary",
  uppercase = true,
  className = "",
}: StatusBadgeProps) => {
  const toneClassName =
    tone === "light"
      ? "text-bg-light text-secondary border"
      : `text-bg-${tone}`;

  return (
    <span
      className={`badge ${toneClassName} ${uppercase ? "text-uppercase" : ""} ${className}`.trim()}
    >
      {text}
    </span>
  );
});

export default StatusBadge;
