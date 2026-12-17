import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { GA_ID } from "../config";

let ready = false;

function init() {
  if (ready || !GA_ID || typeof window === "undefined") return;
  ready = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { send_page_view: false });
}

export function track(event, params = {}) {
  if (!GA_ID || typeof window === "undefined") return;
  init();
  window.gtag?.("event", event, params);
}

export function usePageViews() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    track("page_view", { page_path: pathname + search, page_title: document.title });
  }, [pathname, search]);
}
