"use client";

import { useCallback, useRef, useState } from "react";

export function useToast() {
  const [toast, setToast] = useState(null);
  const t = useRef();
  const show = useCallback((msg, err = false) => {
    setToast({ msg, err });
    clearTimeout(t.current);
    t.current = setTimeout(() => setToast(null), err ? 6000 : 2500);
  }, []);
  const node = toast ? <div className={"toast" + (toast.err ? " err" : "")} role="status">{toast.msg}</div> : null;
  return [show, node];
}
