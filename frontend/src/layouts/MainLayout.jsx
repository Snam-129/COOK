import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Cursor from "../components/ui/Cursor";

function MainLayout({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Cursor />
      <Navbar />

      {/* key theo đường dẫn: mỗi lần chuyển trang nội dung mờ dần hiện ra */}
      <main key={pathname} className="flex-1 animate-fade-in">
        {children}
      </main>

      <footer className="bg-ink px-[6vw] py-10 text-paper">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <p className="font-serif text-3xl font-extrabold tracking-tight">
            Cook<span className="text-brick">.</span>
          </p>
          <p className="max-w-xs text-sm font-light text-paper/70">
            Một không gian tối giản để lưu giữ công thức, kho bếp và danh sách đi chợ.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default MainLayout;
