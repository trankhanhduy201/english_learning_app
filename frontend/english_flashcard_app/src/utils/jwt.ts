import { jwtDecode } from "jwt-decode";
import type { AccessTokenPayload } from "../types";

export const getTokenExp = (
  token: string,
  adjustExp = 120,
): number | null => {
  const decoded = getTokenPayload(token);
  if (!decoded || typeof decoded.exp !== "number") {
    return null;
  }

  return (decoded.exp - adjustExp) * 1000;
};

export const checkTokenExpired = (
  token: string,
  adjustExp?: number,
): boolean => {
  const expiresAt = getTokenExp(token, adjustExp);
  return expiresAt === null || Date.now() >= expiresAt;
};

export const getTokenPayload = (
  token: string,
): AccessTokenPayload | null => {
  try {
    return jwtDecode<AccessTokenPayload>(token);
  } catch {
    return null;
  }
};
