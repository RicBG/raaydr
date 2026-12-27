import type { Metadata } from "next";
import HowItWorksPage from "@/components/site-v2/shared/HowItWorksPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "How RAAYDR works: one subscription, everyone paid",
  description:
    "RAAYDR is a music streaming platform that pays by attention. See how listeners, artists, producers, songwriters and tastemakers each get paid, and how Day One works.",
  path: "/how-it-works",
});

export default function Page() {
  return <HowItWorksPage />;
}
