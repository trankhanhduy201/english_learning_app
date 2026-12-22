import { useCallback, useEffect, useRef, useState } from "react";
import { getAuthManager } from "auth";
import { TOKEN_VERIFY_INTERVAL } from "../auth/constants";

interface UseCheckAuthArgs {
  pageName?: string | null;
  hasCheckExpired?: boolean;
  isPassServerAuth?: boolean;
  skipFirstVerify?: boolean;
}

interface AuthState {
  isLogged: boolean | null;
  isExpired: boolean;
}

const useCheckAuth = ({
  pageName = null,
  hasCheckExpired = false,
  isPassServerAuth = false,
  skipFirstVerify = false,
}: UseCheckAuthArgs) => {
  const [dataAuth, setDataAuth] = useState<AuthState>({
    isLogged: skipFirstVerify ? true : null,
    isExpired: false,
  });
  const countUpRef = useRef(1);

  const setIsLogged = useCallback((isLogged: boolean | null) => {
    setDataAuth((state) =>
      state.isLogged !== isLogged ? { ...state, isLogged } : state,
    );
  }, []);

  const setIsExpired = useCallback((isExpired: boolean) => {
    setDataAuth((state) =>
      state.isExpired !== isExpired ? { ...state, isExpired } : state,
    );
  }, []);

  const throttledVerify = useCallback(async () => {
    if (skipFirstVerify && countUpRef.current === 1) {
      countUpRef.current += 1;
      return;
    }

    setIsLogged(null);
    if (isPassServerAuth) {
      setIsLogged(true);
      return;
    }

    const tokenManager = getAuthManager().getTokenManager();
    const token = await tokenManager.getAccessToken();
    const verified = await tokenManager.verifyToken(token);
    setIsLogged(verified);
  }, [isPassServerAuth, setIsLogged, skipFirstVerify]);

  useEffect(() => {
    void throttledVerify();
  }, [pageName, throttledVerify]);

  useEffect(() => {
    if (!hasCheckExpired) return;

    const checkExpired = async () => {
      const tokenManager = getAuthManager().getTokenManager();
      const token = await tokenManager.getAccessToken();
      const verified = await tokenManager.localVerifyToken(token);
      setIsExpired(!verified);
    };

    const interval = setInterval(checkExpired, TOKEN_VERIFY_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  return {
    ...dataAuth,
    setIsLogged,
    setIsExpired,
  };
};

export default useCheckAuth;
