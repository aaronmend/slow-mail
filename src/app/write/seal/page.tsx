"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SealView } from "@/views/SealView";

// 3.2 Fold & seal — view shared with /demo
function Seal() {
  return <SealView id={useSearchParams().get("id")} />;
}

export default function Page() {
  return (
    <Suspense>
      <Seal />
    </Suspense>
  );
}
