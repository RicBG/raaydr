"use client";

import ErrorScreen from "@/components/ErrorScreen";

/* Row 9682: the boundary for every page under the root layout. The root layout's own header and footer stay. */
export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorScreen {...props} />;
}
