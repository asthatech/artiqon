import { useEffect } from "react";
import { BRAND } from "../config";

export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | ${BRAND.name}` : `${BRAND.name} | Handcrafted Gifts & Custom Letters`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute("content", description);
  }, [title, description]);
}
