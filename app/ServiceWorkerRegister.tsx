"use client";
import { useEffect } from "react";
export default function ServiceWorkerRegister(){useEffect(()=>{if("serviceWorker" in navigator){navigator.serviceWorker.register("/sw.js").catch(()=>{/* PWA remains optional when service workers are blocked. */})}},[]);return null}
