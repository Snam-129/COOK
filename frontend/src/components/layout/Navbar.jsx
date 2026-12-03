import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { THEME_OPTIONS, useTheme } from "../../context/ThemeContext";
import { buttonClasses } from "../ui/buttonStyles";

const links = [
  { to: "/", label: "Trang chủ", end: true },
  { to: "/dishes", label: "Món ăn" },
  { to: "/ingredients", label: "Nguyên liệu" },
  { to: "/pantry", label: "Kho của tôi", auth: true },
  { to: "/shopping-list", label: "Giỏ đi chợ", auth: true },
];

const linkClass = ({ isActive }) =>
  `relative py-1 text-sm font-medium tracking-wide transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-brick after:transition-transform after:duration-500 ${
    isActive
      ? "text-ink after:scale-x-100"
      : "text-ink/70 after:scale-x-0 hover:text-ink hover:after:scale-x-100"
  }`;

function UserAvatar({ user, size = "h-9 w-9" }) {
  const initial = user?.name?.trim().charAt(0).toUpperCase() || "?";

  return user?.avatar ? (
    <img
      src={user.avatar}
      alt=""
      className={`${size} shrink-0 rounded-full object-cover`}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-paper`}
    >
      {initial}
    </span>
  );
}

function AccountMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const { theme, setTheme } = useTheme();
  const name = user?.name || "Tài khoản";

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={`Tài khoản ${name}`}
          aria-expanded={isOpen}
          aria-controls="account-menu"
          className="flex items-center gap-2 rounded-full border border-ink/15 bg-paper px-2 py-1.5 text-ink transition hover:border-ink/30 hover:bg-ink/5"
      >
          <UserAvatar user={user} />
          <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
            {name}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          >
            <path
              d="m5 7.5 5 5 5-5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
      </button>

      {isOpen && (
          <div
            id="account-menu"
            className="absolute right-0 top-full z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-ink/10 bg-paper p-4 text-ink shadow-xl shadow-ink/10"
          >
            <div className="flex items-center gap-3">
              <UserAvatar user={user} size="h-12 w-12" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{name}</p>
                {user?.email && (
                  <p className="truncate text-sm text-ink/65">{user.email}</p>
                )}
              </div>
          </div>

            <Link
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="mt-3 block rounded-lg px-3 py-2 text-sm text-ink/80 transition hover:bg-ink/5 hover:text-ink"
            >
              Thông tin tài khoản
            </Link>

            <div className="my-3 border-t border-ink/10" />

            <div>
              <p className="mb-2 px-1 text-sm font-medium">Giao diện</p>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-ink/5 p-1">
                {THEME_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={theme === option.value}
                    onClick={() => setTheme(option.value)}
                    className={`rounded-lg px-2 py-2 text-xs font-medium transition ${
                      theme === option.value
                        ? "bg-ink text-paper shadow-sm"
                        : "text-ink/75 hover:bg-paper hover:text-ink"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-3 border-t border-ink/10" />

            <button
              type="button"
              onClick={onLogout}
              className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-brick-deep transition hover:bg-brick/10"
            >
              Đăng xuất
            </button>
          </div>
      )}
    </div>
  );
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const visibleLinks = links.filter((link) => !link.auth || isAuthenticated);
  const close = () => setIsOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur">
      <div className="px-[6vw]">
        <div className="flex h-16 items-center justify-between">
          <Link
            to="/"
            onClick={close}
            className="font-serif text-2xl font-extrabold tracking-tight text-ink"
          >
            Cook<span className="text-brick">.</span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            {visibleLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <AccountMenu user={user} onLogout={handleLogout} />
            ) : (
              <div className="hidden items-center gap-3 md:flex">
                <Link to="/login" className={buttonClasses("ghost", "sm")}>
                  Đăng nhập
                </Link>
                <Link to="/register" className={buttonClasses("primary", "sm")}>
                  Đăng ký
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsOpen((value) => !value)}
              aria-label={isOpen ? "Đóng menu" : "Mở menu"}
              aria-expanded={isOpen}
              className="rounded-lg px-2 py-1 text-2xl text-ink transition active:scale-90 md:hidden"
            >
              {isOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="flex animate-fade-up flex-col gap-1 pb-4 md:hidden">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={close}
                className="rounded-lg px-3 py-2 font-medium text-ink/80 transition hover:bg-ink/5 aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-brick aria-[current=page]:underline-offset-4"
              >
                {link.label}
              </NavLink>
            ))}

            {!isAuthenticated && (
              <>
                <div className="my-2 border-t border-ink/10" />
                <Link
                  to="/login"
                  onClick={close}
                  className="rounded-lg px-3 py-2 font-medium text-ink/80 hover:bg-ink/5"
                >
                  Đăng nhập
                </Link>
                <Link to="/register" onClick={close} className={buttonClasses("primary")}>
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
