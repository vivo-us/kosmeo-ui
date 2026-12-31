"use client";

import Portal from "../../overlays/portal/index.js";
import { ToastContainer } from "react-toastify";
import { useEffect, useState } from "react";
import "./styles.css";

/**
 * Where the app's toasts appear: bottom-right, above any open modal, in the
 * theme's colours. Errors stay until closed; the rest close after 5 seconds.
 * Render one, at the app's root, and raise toasts with `toast` from
 * `react-toastify`.
 */
const Toaster = () => {
  // A portal in the first render doesn't match server-rendered markup.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    // Outside #root: styles.css isolates it, so nothing inside can stack above a modal.
    <Portal>
      <ToastContainer
        className="k-toaster"
        position="bottom-right"
        newestOnTop
        closeOnClick
      />
    </Portal>
  );
};

export default Toaster;
