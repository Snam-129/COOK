import { useCallback, useEffect, useRef, useState } from "react";

// Tải dữ liệu theo `deps`.
// - loading: chỉ true ở lần tải đầu tiên (hiện skeleton)
// - refreshing: đang tải lại khi deps đổi / reload() (giữ dữ liệu cũ, làm mờ nhẹ)
// - bỏ qua phản hồi cũ nếu đã có yêu cầu mới (tránh xung đột khi gõ tìm kiếm nhanh)
export default function useFetch(fetcher, deps = []) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const fetcherRef = useRef(fetcher);
  const key = `${JSON.stringify(deps)}|${tick}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let cancelled = false;

    fetcherRef
      .current()
      .then((data) => {
        if (!cancelled) setResult({ key, data, error: "" });
      })
      .catch((error) => {
        if (!cancelled) {
          setResult((previous) => ({ key, data: previous.data, error: error.message }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [key]);

  const reload = useCallback(() => setTick((value) => value + 1), []);
  const mutate = useCallback(
    (updater) => setResult((previous) => ({ ...previous, data: updater(previous.data) })),
    [],
  );

  return {
    data: result.data,
    error: result.error,
    loading: result.key === null,
    refreshing: result.key !== null && result.key !== key,
    reload,
    mutate,
  };
}
