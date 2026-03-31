import { useEffect } from "react";

export default function useKeyBoard(onKeyDown, onKeyUp, element = window) {
  useEffect(() => {
    element.addEventListener("keydown", onKeyDown);
    if (onKeyUp) {
      element.addEventListener("keyup", onKeyUp);
    }
    return () => {
      element.removeEventListener("keydown", onKeyDown);
      element.removeEventListener("keyup", onKeyUp);
    };
  }, [element, onKeyDown, onKeyUp]);
}
