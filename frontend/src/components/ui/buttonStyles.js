const variants = {
  primary: "btn-wipe text-paper",
  dark: "btn-wipe text-paper",
  outline: "border border-ink/30 text-ink hover:border-ink hover:bg-ink hover:text-paper",
  danger: "bg-brick-deep text-paper hover:bg-ink",
  ghost: "text-ink/75 hover:bg-ink/5 hover:text-ink",
  // dùng trên nền mực (hero)
  light: "bg-paper text-ink hover:bg-brick-deep hover:text-paper",
  lightOutline: "border border-paper/40 text-paper hover:bg-paper hover:text-ink",
};

const sizes = {
  sm: "px-4 py-1.5 text-sm",
  md: "px-5 py-2.5",
  lg: "px-8 py-4 text-base",
};

// Dùng cho cả <button> và <Link> để giao diện nút đồng nhất
export const buttonClasses = (variant = "primary", size = "md") =>
  `inline-flex items-center justify-center gap-2 rounded-full font-medium transition duration-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 ${sizes[size]} ${variants[variant]}`;
