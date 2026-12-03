import { Link } from "react-router-dom";
import { difficultyStyle, stagger } from "../../utils/constants";
import { buttonClasses } from "./buttonStyles";

function DishCard({ dish, index = 0 }) {
  return (
    <article
      style={stagger(index)}
      className="group flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-100"
    >
      <div className="flex h-36 items-center justify-center bg-linear-to-br from-orange-50 to-amber-100">
        <span
          className="text-5xl transition duration-300 group-hover:rotate-6 group-hover:scale-125"
          role="img"
          aria-label="Món ăn"
        >
          🍲
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h2 className="mb-2 text-lg font-semibold text-gray-800">{dish.name}</h2>

        <p className="mb-3 line-clamp-2 text-sm text-gray-600">
          {dish.description || "Chưa có mô tả cho món ăn này."}
        </p>

        <div className="mb-4 flex flex-wrap gap-2 text-sm">
          {dish.cooking_time != null && (
            <span className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">
              🕒 {dish.cooking_time} phút
            </span>
          )}

          {dish.difficulty && (
            <span
              className={`rounded-full px-3 py-1 ${difficultyStyle[dish.difficulty] || "bg-orange-100 text-orange-800"}`}
            >
              {dish.difficulty}
            </span>
          )}
        </div>

        <Link
          to={`/dishes/${dish.id}`}
          className={`${buttonClasses("primary", "sm")} mt-auto self-start`}
        >
          Xem công thức
        </Link>
      </div>
    </article>
  );
}

export default DishCard;
