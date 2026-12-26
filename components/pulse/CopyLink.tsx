"use client";

import { useState } from "react";
import styles from "./PostRail.module.css";

/* Copy the post's address. Falls back to selecting nothing and saying so, rather than pretending it worked. */
export default function CopyLink({ url }: { url: string }) {
  const [state, setState] = useState<"rest" | "done" | "failed">("rest");
  return (
    <button
      type="button"
      className={styles.shareLink}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setState("done");
        } catch {
          setState("failed");
        }
        window.setTimeout(() => setState("rest"), 2200);
      }}
    >
      {state === "done" ? "Link copied" : state === "failed" ? "Copy failed" : "Copy link"}
    </button>
  );
}
