"use client";

import { useGSAP as useGsapHook } from "@gsap/react";
import gsapCore from "gsap";

gsapCore.registerPlugin(useGsapHook);

export const gsap = gsapCore;
export const useGSAP = useGsapHook;

if (typeof window !== "undefined") {
  (window as Window & { gsap?: typeof gsapCore }).gsap = gsapCore;
}
