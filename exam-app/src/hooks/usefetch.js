import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";

export default function useFetch(url, initialValue = []) {
  const [data, setData] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(url);
      setData(response.data);
      return response.data;
    } catch (err) {
      setError(err.message);
      return initialValue;
    } finally {
      setLoading(false);
    }
  }, [url, initialValue]);

  useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await api.get(url);
        if (alive) setData(response.data);
      } catch (err) {
        if (alive) setError(err.message);
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [url]);

  return { data, setData, loading, error, refetch };
}
