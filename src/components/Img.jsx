import { useState } from "react";
import { ph } from "../lib/placeholder";

/* Image with lazy loading and a graceful fallback if a link ever breaks */
export default function Img({ src, alt = "", label = "Artiqon", className, eager, ...rest }) {
  const [bad, setBad] = useState(false);
  return (
    <img
      src={bad || !src ? ph(label) : src}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setBad(true)}
      {...rest}
    />
  );
}
