import { useEffect, useState } from "react";
import { ApiResult } from "../api/stats";

/**
 * API 조회 결과를 { data, error, loading }으로 관리한다.
 * load가 null을 돌려주면 조회하지 않는다. load와 onUnauthorized는 useCallback으로 넘겨야 한다.
 */
export function useApiData<T>(load: () => Promise<ApiResult<T>> | null, onUnauthorized: () => void) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const request = load();
    if (!request) return;
    let cancelled = false;
    setLoading(true);
    setError("");

    request.then((result) => {
      if (cancelled) return;
      if (result.status === "unauthorized") {
        onUnauthorized();
        return;
      }
      if (result.status === "error") {
        setError(result.message);
        setData(null);
      } else {
        setData(result.data);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [load, onUnauthorized]);

  return { data, error, loading };
}
