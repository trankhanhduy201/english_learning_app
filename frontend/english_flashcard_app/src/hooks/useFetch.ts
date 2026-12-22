import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { throttle } from "lodash";
import { ERROR_TYPE } from "../constants";
import { setAlert } from "../stores/slices/alertSlice";
import type { AppDispatch } from "../stores/store";

interface FetchResult<T> {
  data?: T | null;
}

interface UseFetchArgs<T> {
  callApiFunc: (options: { signal: AbortSignal }) => Promise<FetchResult<T> | null>;
  manualFetch?: boolean;
  throttlingFetch?: number;
}

const getErrorMessage = (error: unknown): string => {
  if (typeof error !== "object" || error === null || !("errors" in error)) {
    return "Something wrong";
  }

  const errors = error.errors;
  if (typeof errors === "object" && errors !== null && "detail" in errors) {
    const detail = errors.detail;
    if (typeof detail === "string") return detail;
  }

  return "Something wrong";
};

const useFetch = <T = unknown>({
  callApiFunc,
  manualFetch = false,
  throttlingFetch = 0.5,
}: UseFetchArgs<T>) => {
  const [data, setData] = useState<T | [] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const dispatch = useDispatch<AppDispatch>();

  const allowFetch = useRef(!manualFetch);

  const refetch = useMemo(
    () =>
      throttle(
        () => {
          allowFetch.current = true;
          setReload((previous) => previous + 1);
        },
        throttlingFetch * 1000,
        { leading: true, trailing: false },
      ),
    [throttlingFetch],
  );

  useEffect(() => {
    if (!allowFetch.current) return;

    const controller = new AbortController();
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const results = await callApiFunc({ signal: controller.signal });
        setData(results?.data ?? []);
      } catch (caughtError) {
        const isAbortError =
          typeof caughtError === "object"
          && caughtError !== null
          && "name" in caughtError
          && caughtError.name === "AbortError";
        if (!isAbortError) {
          const message = getErrorMessage(caughtError);
          setError(message);
          dispatch(setAlert({ type: ERROR_TYPE, message }));
        }
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
    return () => controller.abort();
  }, [callApiFunc, dispatch, reload]);

  return { data, loading, error, refetch };
};

export default useFetch;
