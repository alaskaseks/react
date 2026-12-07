import { useEffect, useState } from "react";

interface FetchState<T>{
    data: T | null;
    loading: boolean;
    error: string | null;
}

function useFetch<T>(url: string): FetchState<T>{
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        const load = async () => {
            setLoading(true);
            setError(null);
            setData(null);

            try {
                const response = await fetch(url, { signal: controller.signal });
                if (!response.ok) {
                    throw new Error(`${response.status} ${response.statusText}`);
                }
                setData(await response.json());
            } catch (e) {
                if (controller.signal.aborted) return;
                setError(e instanceof Error ? e.message : "Something went wrong");
            }

            setLoading(false);
        }

        load();

        return () => controller.abort();
    }, [url])

    return { data, loading, error };
}

export default useFetch;
