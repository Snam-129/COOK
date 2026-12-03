import Spinner from "./Spinner";
import { buttonClasses } from "./buttonStyles";

function Button({
  children,
  type = "button",
  onClick,
  className = "",
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  ...rest
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${buttonClasses(variant, size)} ${className}`}
      {...rest}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export default Button;
