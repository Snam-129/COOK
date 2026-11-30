import { Link } from "react-router-dom";

function DishCard({ dish }) {
  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="mb-3 flex h-36 items-center justify-center rounded-lg bg-orange-50">
        <span className="text-5xl" role="img" aria-label="Món ăn">
          🍲
        </span>
      </div>

      <h2 className="mb-2 text-lg font-semibold text-gray-800">{dish.name}</h2>

      <p className="mb-3 text-sm text-gray-600">
        {dish.description || "Chưa có mô tả cho món ăn này."}
      </p>

      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        {dish.cooking_time != null && (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">
            🕒 {dish.cooking_time} phút
          </span>
        )}

        {dish.difficulty && (
          <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-800">
            {dish.difficulty}
          </span>
        )}
      </div>

      <Link
        to={`/dishes/${dish.id}`}
        className="inline-block rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
      >
        Xem công thức
      </Link>
    </article>
  );
}

export default DishCard;
