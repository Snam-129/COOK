import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDishById } from "../services/dishes.service";

function DishDetail() {
  const { id } = useParams();
  const [dish, setDish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDish = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getDishById(id);
        setDish(data);
      } catch (err) {
        setError(err.message || "Không thể tải thông tin món ăn.");
      } finally {
        setLoading(false);
      }
    };

    fetchDish();
  }, [id]);

  if (loading) {
    return <p className="p-4">Đang tải thông tin món ăn...</p>;
  }

  if (error) {
    return (
      <div className="p-4">
        <p role="alert" className="text-red-600">
          {error}
        </p>
        <Link to="/dishes" className="mt-4 inline-block text-orange-600">
          Quay lại danh sách món ăn
        </Link>
      </div>
    );
  }

  if (!dish) {
    return <p className="p-4">Không tìm thấy món ăn.</p>;
  }

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6">
      <Link
        to="/dishes"
        className="mb-6 inline-block text-orange-600 hover:underline"
      >
        ← Quay lại danh sách món ăn
      </Link>

      <header className="mb-8">
        <div className="mb-4 flex h-44 items-center justify-center rounded-2xl bg-orange-50">
          <span className="text-6xl" role="img" aria-label="Món ăn">
            🍲
          </span>
        </div>

        <h1 className="mb-3 text-3xl font-bold text-gray-900">{dish.name}</h1>

        <p className="mb-4 leading-7 text-gray-600">
          {dish.description || "Chưa có mô tả cho món ăn này."}
        </p>

        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-orange-100 px-3 py-2 text-orange-800">
            🕒 {dish.cooking_time ?? "Chưa cập nhật"}
            {dish.cooking_time != null ? " phút" : ""}
          </span>

          <span className="rounded-full bg-gray-100 px-3 py-2 text-gray-700">
            Độ khó: {dish.difficulty || "Chưa cập nhật"}
          </span>
        </div>
      </header>

      <section className="mb-8">
        <h2 className="mb-4 text-xl font-bold text-gray-900">Nguyên liệu</h2>

        {dish.ingredients?.length > 0 ? (
          <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
            {dish.ingredients.map((ingredient) => (
              <li
                key={ingredient.id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div>
                  <p className="font-medium text-gray-800">{ingredient.name}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    {ingredient.ingredient_type || "Nguyên liệu"}
                  </p>
                </div>

                <span className="shrink-0 text-sm font-medium text-gray-700">
                  {ingredient.quantity || "Chưa có định lượng"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">Chưa có dữ liệu nguyên liệu.</p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-900">Cách chế biến</h2>

        {dish.steps?.length > 0 ? (
          <ol className="space-y-4">
            {dish.steps.map((step) => (
              <li
                key={step.step_number}
                className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 font-bold text-white">
                  {step.step_number}
                </span>

                <p className="pt-1 leading-7 text-gray-700">
                  {step.instruction}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-gray-500">Chưa có hướng dẫn chế biến.</p>
        )}
      </section>
    </main>
  );
}

export default DishDetail;
