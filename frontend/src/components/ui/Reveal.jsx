import { useEffect, useRef, useState } from "react";

// Hiện dần khi cuộn tới (CSS ở .reveal trong index.css). Chỉ dùng với thẻ HTML thường (li, div, section...).
function Reveal({ as: Tag = "div", index = 0, className = "", children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-shown={shown}
      style={{ transitionDelay: shown ? `${Math.min(index, 6) * 90}ms` : "0ms" }}
      className={`reveal ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default Reveal;
