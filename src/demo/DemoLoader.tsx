"use client";

import dynamic from "next/dynamic";
import s from "./demo.module.css";

// The demo runs entirely in the browser (its clock and data are local), so skip server rendering.
export const DemoLoader = dynamic(() => import("./DemoApp").then((m) => m.DemoApp), {
  ssr: false,
  loading: () => <div className={s.page} />,
});
