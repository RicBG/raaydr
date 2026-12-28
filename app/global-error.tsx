"use client";

import ErrorScreen from "@/components/ErrorScreen";

/* Row 9682: the last net. It replaces the root layout when the layout itself fails, so it must bring its own html and body. */
export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-GB">
      <body style={{ margin: 0 }}>
        <ErrorScreen {...props} />
      </body>
    </html>
  );
}
