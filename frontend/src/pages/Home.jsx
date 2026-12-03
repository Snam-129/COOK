import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import { getMoods } from "../services/moods.service";
import { getPopularIngredients } from "../services/ingredients.service";
import EditorialRow from "../components/ui/EditorialRow";
import { Skeleton } from "../components/ui/Feedback";
import { buttonClasses } from "../components/ui/buttonStyles";

const WORDS = ["cà chua", "hành tím", "gừng", "rau thơm"];

const sections = [
  {
    to: "/dishes",
    title: "Món ăn",
    meta: "Tìm món, xem nguyên liệu và cách chế biến.",
  },
  {
    to: "/ingredients",
    title: "Nguyên liệu",
    meta: "Tra cứu nguyên liệu theo danh mục.",
  },
  {
    to: "/pantry",
    title: "Kho của tôi",
    meta: "Nguyên liệu đang có và những món nấu được ngay.",
  },
  {
    to: "/shopping-list",
    title: "Giỏ đi chợ",
    meta: "Danh sách cần mua, tick khi đã mua xong.",
  },
];

function RotatingWord() {
  const [state, setState] = useState({ index: 0, leaving: false });

  useEffect(() => {
    let swapTimer;

    const interval = setInterval(() => {
      setState((current) => ({ ...current, leaving: true }));
      swapTimer = setTimeout(() => {
        setState((current) => ({
          index: (current.index + 1) % WORDS.length,
          leaving: false,
        }));
      }, 400);
    }, 4000);

    return () => {
      clearInterval(interval);
      clearTimeout(swapTimer);
    };
  }, []);

  return (
    <span className="swap">
      <span
        key={state.index}
        className={`word ${state.leaving ? "word-out" : "word-in"}`}
      >
        {WORDS[state.index]}
      </span>
    </span>
  );
}

function Home() {
  const { isAuthenticated, user } = useAuth();
  const moods = useFetch(() => getMoods().catch(() => []), []);
  const popular = useFetch(() => getPopularIngredients().catch(() => []), []);

  return (
    <div>
      <header className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-ink px-[6vw] pb-24 pt-12 text-paper">
        <div className="grid flex-1 items-center gap-[4vw] md:grid-cols-[1.1fr_0.9fr]">
          <div className="text-center md:text-left">
            <p className="mb-6 text-sm font-light tracking-wide text-paper/70">
              {isAuthenticated && user?.name
                ? `Chào ${user.name}, hôm nay nấu gì?`
                : "Chào mừng đến với Cook"}
            </p>

            <h1 className="text-[clamp(3rem,8vw,6.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              <span className="hero-line">
                <span>Hương vị</span>
              </span>
              <span className="hero-line">
                <span style={{ "--d": "0.15s" }}>bắt đầu từ</span>
              </span>
              <span className="hero-line">
                <span style={{ "--d": "0.3s" }}>
                  <RotatingWord />
                </span>
              </span>
            </h1>

            <p className="lead-in mx-auto mt-8 max-w-[32ch] text-lg font-light leading-relaxed md:mx-0">
              Một không gian tối giản để lưu giữ những công thức nấu ăn đẹp
              nhất. Đọc, nấu và cảm nhận.
            </p>

            <div className="lead-in mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link to="/dishes" className={buttonClasses("light", "lg")}>
                Khám phá món ăn
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className={buttonClasses("lightOutline", "lg")}
                >
                  Tạo tài khoản
                </Link>
              )}
            </div>
          </div>

          <div className="scene order-first md:order-none" aria-hidden="true">
            <i
              className="drop"
              style={{ "--x": "36%", "--s": "12px", "--d": "0s" }}
            />
            <i
              className="drop"
              style={{ "--x": "48%", "--s": "9px", "--d": "0.6s" }}
            />
            <i
              className="drop"
              style={{ "--x": "60%", "--s": "14px", "--d": "1.2s" }}
            />
            <i
              className="drop"
              style={{ "--x": "42%", "--s": "8px", "--d": "1.8s" }}
            />

            <svg viewBox="0 0 300 300">
              <g className="steam">
                <path d="M110 120 q-12 -18 0 -34 q12 -16 0 -32" />
                <path d="M150 112 q-12 -18 0 -34 q12 -16 0 -32" />
                <path d="M190 120 q-12 -18 0 -34 q12 -16 0 -32" />
              </g>
              <g className="pan-group">
                <rect
                  x="230"
                  y="185"
                  width="65"
                  height="12"
                  rx="6"
                  fill="currentColor"
                  opacity="0.5"
                />
                <ellipse
                  cx="150"
                  cy="200"
                  rx="100"
                  ry="28"
                  fill="currentColor"
                  opacity="0.1"
                />
                <ellipse
                  cx="150"
                  cy="190"
                  rx="100"
                  ry="28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
                <path
                  d="M50 190 q10 60 100 60 q90 0 100 -60"
                  fill="currentColor"
                  opacity="0.15"
                />
                <path
                  d="M50 190 q10 60 100 60 q90 0 100 -60"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-[6vw] pb-8 pt-28">
        <div className="mb-14">
          <h2 className="mb-3 text-[clamp(2rem,4vw,3rem)] font-semibold">
            Khám phá Cook
          </h2>
          <p className="text-lg font-light text-ink/75">
            Mọi thứ cho bữa ăn của bạn, gọn trong bốn mục.
          </p>
        </div>

        <ul className="reveal-list">
          {sections.map((section, index) => (
            <EditorialRow
              key={section.to}
              to={section.to}
              index={index}
              title={section.title}
              meta={section.meta}
            />
          ))}
        </ul>

        <section className="mt-24">
          <h2 className="mb-2 text-[clamp(1.6rem,3vw,2.2rem)] font-semibold">
            Bạn đang muốn ăn gì?
          </h2>
          <p className="font-light text-ink/75">
            Chọn một tâm trạng, Cook lọc món phù hợp.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {moods.loading &&
              Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-10 w-24 rounded-full" />
              ))}

            {/* Chỉ đổi màu khi hover, không di chuyển */}
            {(moods.data || []).map((mood) => (
              <Link
                key={mood.id}
                to={`/dishes?mood=${mood.id}`}
                className="rounded-full border border-ink/25 px-5 py-2 text-sm font-medium text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-paper"
              >
                {mood.name}
              </Link>
            ))}
          </div>
        </section>

        {(popular.data || []).length > 0 && (
          <section className="mt-20">
            <h2 className="mb-5 text-[clamp(1.6rem,3vw,2.2rem)] font-semibold">
              Nguyên liệu phổ biến
            </h2>
            <p className="font-serif text-2xl leading-relaxed text-ink/80">
              {popular.data.map((ingredient, index) => (
                <span key={ingredient.id}>
                  {index > 0 && <span className="mx-3 text-brick">/</span>}
                  <Link
                    to="/ingredients"
                    className="italic transition-colors duration-300 hover:text-brick-deep"
                  >
                    {ingredient.name}
                  </Link>
                </span>
              ))}
            </p>
          </section>
        )}
      </main>

      <section className="mx-6 mt-24 border-t border-ink/10 px-[6vw] pb-28 pt-24 text-center">
        <p className="mb-10 font-serif text-[clamp(2rem,5vw,3.5rem)] tracking-tight">
          Bạn vừa nấu món gì?
        </p>
        <Link
          to={isAuthenticated ? "/dishes/new" : "/register"}
          className={buttonClasses("primary", "lg")}
        >
          {isAuthenticated ? "Thêm công thức" : "Bắt đầu ngay"}
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}

export default Home;
