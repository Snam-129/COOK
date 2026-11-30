import { Link } from "react-router-dom";

const features = [
  {
    title: "Khám phá món ăn",
    description: "Tìm món ăn, xem nguyên liệu và cách chế biến.",
    icon: "🍲",
    path: "/dishes",
    action: "Xem món ăn",
  },
  {
    title: "Nguyên liệu",
    description: "Tra cứu các nguyên liệu và danh mục.",
    icon: "🥕",
    path: "/ingredients",
    action: "Xem nguyên liệu",
  },
];

function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <section className="rounded-3xl bg-orange-50 px-6 py-10 sm:px-10 sm:py-14">
        <p className="mb-3 font-semibold text-orange-600">
          CHÀO MỪNG ĐẾN VỚI COOK
        </p>

        <h1 className="max-w-2xl text-3xl font-bold leading-tight text-gray-900 sm:text-5xl">
          Khám phá món ngon, nấu ăn dễ dàng
        </h1>

        <p className="mt-4 max-w-xl leading-7 text-gray-600">
          Tìm kiếm món ăn, xem nguyên liệu cần chuẩn bị và làm theo hướng dẫn
          chế biến ngay tại nhà.
        </p>

        <Link
          to="/dishes"
          className="mt-7 inline-flex items-center rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
        >
          Khám phá món ăn
          <span className="ml-2" aria-hidden="true">
            →
          </span>
        </Link>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-gray-900">Khám phá COOK</h2>

        <p className="mt-2 text-gray-600">Chọn chức năng bạn muốn sử dụng.</p>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {features.map((feature) => (
            <article
              key={feature.path}
              className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-orange-300 hover:shadow-md"
            >
              <div className="text-4xl" aria-hidden="true">
                {feature.icon}
              </div>

              <h3 className="mt-4 text-xl font-semibold text-gray-900">
                {feature.title}
              </h3>

              <p className="mt-2 leading-6 text-gray-600">
                {feature.description}
              </p>

              <Link
                to={feature.path}
                className="mt-5 inline-flex font-semibold text-orange-600 hover:text-orange-700"
              >
                {feature.action} →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
