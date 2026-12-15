"use client";

import dynamic from "next/dynamic";

const SmokeBackground = dynamic(() => import("./SmokeBackground"), {
  ssr: false,
});

export default function Background() {
  return <SmokeBackground />;
}
