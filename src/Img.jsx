import { useState } from "react";
export default function Img({ src, alt, className = "", eager }) {
  const [bad, setBad] = useState(false);
  if (bad)
    return (
      <div className={"ph " + className} role="img" aria-label={alt}>
        <span>
          {alt}
          <small>add {src}</small>
        </span>
      </div>
    );
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setBad(true)}
    />
  );
}
