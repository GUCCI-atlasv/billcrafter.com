"use client";

// Google Analytics 4. Skipped on routes where it would do harm:
//  - /render/*  headless Chrome loads this to build PDFs and waits for network
//               idle, so a tag there slows every export and counts bot visits;
//  - /i/*       invoice share links — the secret token is in the URL and would
//               be sent to Google as page_location;
//  - /admin     internal.
import { useEffect } from "react";
import Script from "next/script";
import { getLandingSlug } from "@/lib/analytics";
import { publicSlug } from "@/lib/analyticsSchema";
import { usePathname } from "next/navigation";

const GA_ID = "G-HXYSH8V2T3";

export default function GoogleAnalytics() {
  const path = usePathname() || "/";
  // Capture a catalog/guide landing even when the first interaction is on
  // another page. Rewrites may expose the internal /i18n/ prefix to Next.
  useEffect(() => { getLandingSlug(); }, [path]);
  if (!publicSlug(path.replace(/^\/i18n\//, "/"))) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
