import { useEffect } from "react";
import type { RefObject } from "react";

function useClickOutside<T extends HTMLElement>(ref: RefObject<T | null>, callback: () => void){
    useEffect(() => {
        const handleClick = (e: MouseEvent | TouchEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                callback();
            }
        }

        document.addEventListener("mousedown", handleClick);
        document.addEventListener("touchstart", handleClick);

        return () => {
            document.removeEventListener("mousedown", handleClick);
            document.removeEventListener("touchstart", handleClick);
        }
    }, [ref, callback])
}

export default useClickOutside;
