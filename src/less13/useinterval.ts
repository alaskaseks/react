import { useCallback, useEffect, useRef, useState } from "react";

interface IntervalControls{
    isRunning: boolean;
    start: () => void;
    stop: () => void;
}

function useInterval(callback: () => void, delay: number, autoStart: boolean = true): IntervalControls{
    const [isRunning, setIsRunning] = useState<boolean>(autoStart);
    const savedCallback = useRef<() => void>(callback);

    useEffect(() => {
        savedCallback.current = callback;
    }, [callback])

    useEffect(() => {
        if (!isRunning) return;

        const timer = setInterval(() => savedCallback.current(), delay);

        return () => clearInterval(timer);
    }, [isRunning, delay])

    const start = useCallback(() => setIsRunning(true), []);
    const stop = useCallback(() => setIsRunning(false), []);

    return { isRunning, start, stop };
}

export default useInterval;
