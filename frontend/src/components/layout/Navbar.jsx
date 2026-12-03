import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Button from "../ui/Button";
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

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="text-sm font-medium text-ink underline decoration-brick decoration-1 underline-offset-4 transition hover:decoration-2"
                >
                  {user?.name || "Tài khoản"}
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  Đăng xuất
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className={buttonClasses("ghost", "sm")}>
                  Đăng nhập
                </Link>
                <Link to="/register" className={buttonClasses("primary", "sm")}>
                  Đăng ký
                </Link>
              </>
            )}
          </div>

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

            <div className="my-2 border-t border-ink/10" />

            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={close}
                  className="rounded-lg px-3 py-2 font-medium text-ink/80 hover:bg-ink/5"
                >
                  Hồ sơ ({user?.name || "Tài khoản"})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2 text-left font-medium text-brick-deep hover:bg-brick/10"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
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
