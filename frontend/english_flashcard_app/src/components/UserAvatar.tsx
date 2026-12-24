import type { CSSProperties } from "react";
import { API_BASE_URL } from "../configs";
import type { UserAvatar as UserAvatarData } from "../types";
import { normalizeStringValue } from "../utils";

const AVATAR_COLORS = [
  "#003BFF",
  "#008F3C",
  "#D50000",
  "#E65100",
  "#5200CC",
  "#008F78",
  "#0097C7",
  "#3500B8",
  "#C00068",
  "#E69A00",
];

export const normalizeUserData = (
  user: UserAvatarData | null,
) => {
  const firstName = normalizeStringValue(user?.first_name);
  const lastName = normalizeStringValue(user?.last_name);
  const fullName =
    normalizeStringValue(user?.full_name)
    || [firstName, lastName].filter(Boolean).join(" ");

  return {
    username: normalizeStringValue(user?.username),
    full_name: fullName,
    first_name: firstName,
    last_name: lastName,
    avatar: user?.avatar ?? null,
  };
};

export const getUserDisplayName = (
  user: UserAvatarData | null,
) => {
  const normalized = normalizeUserData(user);
  const candidate = normalized.full_name || normalized.username || "User";
  return normalizeStringValue(candidate);
};

export const getUserAvatarInitial = (
  user: UserAvatarData | null,
) => {
  const fullName = getUserDisplayName(user);
  return (fullName.charAt(0) || "U").toUpperCase();
};

export const getUserAvatarBackground = (
  user: UserAvatarData | null,
) => {
  const source = getUserDisplayName(user);
  const hash = Array.from(source).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

export const resolveAvatarUrl = (avatarValue: string | null | undefined) => {
  if (!avatarValue) {
    return null;
  }

  const value = avatarValue.toString().trim();
  if (!value) {
    return null;
  }

  if (value.startsWith("http")) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${API_BASE_URL}${value}`;
  }

  return `${API_BASE_URL}/media/${value}`;
};

export const getUserAvatarImageSrc = (
  user: UserAvatarData | null,
) => {
  const normalized = normalizeUserData(user);
  return resolveAvatarUrl(
    typeof normalized.avatar === "string" ? normalized.avatar : null,
  );
};

interface UserAvatarProps {
  user: UserAvatarData | null;
  size?: number;
  className?: string;
  style?: CSSProperties;
  alt?: string;
}

export const UserAvatar = ({
  user,
  size = 32,
  className = "",
  style = {},
  alt,
}: UserAvatarProps) => {
  const normalizedUser = normalizeUserData(user);
  const src = getUserAvatarImageSrc(normalizedUser);
  const initial = getUserAvatarInitial(normalizedUser);
  const backgroundColor = getUserAvatarBackground(normalizedUser);

  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? getUserAvatarInitial(user)}
        className={`rounded-circle ${className}`.trim()}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          objectFit: "cover",
          ...style,
        }}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`d-inline-flex align-items-center justify-content-center rounded-circle text-white fw-semibold ${className}`.trim()}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        minWidth: `${size}px`,
        minHeight: `${size}px`,
        backgroundColor,
        fontSize: `${Math.max(12, size * 0.42)}px`,
        ...style,
      }}
      title={alt ?? getUserDisplayName(user)}
      aria-label={alt ?? getUserDisplayName(user)}
    >
      {initial}
    </div>
  );
};

export default UserAvatar;
