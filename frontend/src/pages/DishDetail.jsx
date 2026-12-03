import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { useToast } from "../context/ToastContext";
import { deleteDish, getDishById } from "../services/dishes.service";
import { getAllPantryItems } from "../services/pantry.service";
import { getShoppingList } from "../services/shoppingList.service";
import Button from "../components/ui/Button";
import ConfirmModal from "../components/ui/ConfirmModal";
import { ErrorState, Skeleton } from "../components/ui/Feedback";
import { buttonClasses } from "../components/ui/buttonStyles";
import { addManyToCart } from "../utils/cart";
import { difficultyStyle, stagger } from "../utils/constants";

function DishDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const dishQuery = useFetch(() => getDishById(id), [id]);
  const pantryQuery = useFetch(() => getAllPantryItems().catch(() => []), []);
  const cartQuery = useFetch(() => getShoppingList().catch(() => []), []);

  const [addingIds, setAddingIds] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (dishQuery.loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6" aria-busy="true">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-44 rounded-2xl" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (dishQuery.error || !dishQuery.data) {
    return (
      <div className="mx-auto max-w-4xl p-4 sm:p-6">
        <ErrorState
          message={dishQuery.error || "Không tìm thấy món ăn."}
          onRetry={dishQuery.reload}
        />
        <Link to="/dishes" className="mt-4 inline-block text-brick-deep hover:underline">
          ← Quay lại danh sách món ăn
        </Link>
      </div>
    );
  }

  const dish = dishQuery.data;
  const pantryIds = new Set((pantryQuery.data || []).map((item) => Number(item.ingredient_id)));
  const cartIds = new Set(
    (cartQuery.data || []).filter((item) => !item.is_completed).map((item) => Number(item.ingredient_id)),
  );

  const ingredients = dish.ingredients || [];
  const missing = ingredients.filter((item) => !pantryIds.has(Number(item.id)));
  const addable = missing.filter((item) => !cartIds.has(Number(item.id)));

  const addToCart = async (list) => {
    if (list.length === 0) return;
    const ids = list.map((item) => item.id);

    setAddingIds((current) => [...current, ...ids]);
    const { ok, failed } = await addManyToCart(
      list.map((item) => ({ ingredient_id: item.id, quantity: item.quantity })),
    );
    setAddingIds((current) => current.filter((value) => !ids.includes(value)));

    if (ok) toast.success(`Đã thêm ${ok} nguyên liệu vào giỏ đi chợ`);
    if (failed) toast.error(`Có ${failed} nguyên liệu chưa thêm được, hãy thử lại`);
    cartQuery.reload();
  };

  const handleDelete = async () => {
    try {
      await deleteDish(id);
      toast.success("Đã xóa món ăn");
      navigate("/dishes", { replace: true });
    } catch (error) {
      toast.error(error.message);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <Link
        to="/dishes"
        className="mb-6 inline-block text-brick-deep transition hover:-translate-x-1 hover:underline"
      >
        ← Quay lại danh sách món ăn
      </Link>

      <header className="mb-8 animate-fade-up">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-6xl">{dish.name}</h1>

          <div className="flex gap-2">
            <Link to={`/dishes/${dish.id}/edit`} className={buttonClasses("outline", "sm")}>
              Sửa món
            </Link>
            <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
              Xóa
            </Button>
          </div>
        </div>

        <p className="mb-4 mt-3 leading-7 text-ink/75">
          {dish.description || "Chưa có mô tả cho món ăn này."}
        </p>

        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-ink/10 px-3 py-2 text-ink">
            {dish.cooking_time ?? "Chưa cập nhật"}
            {dish.cooking_time != null ? " phút" : ""}
          </span>

          <span
            className={`rounded-full px-3 py-2 ${difficultyStyle[dish.difficulty] || "bg-ink/10 text-ink/85"}`}
          >
            Độ khó: {dish.difficulty || "Chưa cập nhật"}
          </span>

          {(dish.moods || []).map((mood) => (
            <Link
              key={mood.id}
              to={`/dishes?mood=${mood.id}`}
              className="rounded-full bg-ink/10 px-3 py-2 text-ink transition hover:bg-ink/15"
            >
              {mood.name}
            </Link>
          ))}
        </div>
      </header>

      <section className="mb-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-ink">Nguyên liệu</h2>
            {ingredients.length > 0 && !pantryQuery.loading && (
              <p className="mt-0.5 text-sm text-ink/70">
                {missing.length === 0
                  ? "Bạn đã có đủ nguyên liệu trong kho."
                  : `Còn thiếu ${missing.length}/${ingredients.length} nguyên liệu so với kho của bạn.`}
              </p>
            )}
          </div>

          {addable.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => addToCart(addable)}
              loading={addable.some((item) => addingIds.includes(item.id))}
            >
              Thêm {addable.length} nguyên liệu thiếu vào giỏ
            </Button>
          )}
        </div>

        {ingredients.length > 0 ? (
          <ul className="divide-y divide-ink/10 rounded-xl border border-ink/10 bg-paper">
            {ingredients.map((ingredient, index) => {
              const inPantry = pantryIds.has(Number(ingredient.id));
              const inCart = cartIds.has(Number(ingredient.id));

              return (
                <li
                  key={ingredient.id}
                  style={stagger(index, 50)}
                  className="flex animate-fade-up flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <p className="font-medium text-ink">{ingredient.name}</p>
                    <p className="mt-1 text-sm text-ink/70">
                      {ingredient.ingredient_type || "Nguyên liệu"} ·{" "}
                      {ingredient.quantity || "Chưa có định lượng"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {inPantry ? (
                      <span className="rounded-full bg-ink/10 px-3 py-1 text-sm text-ink">
                        Có trong kho
                      </span>
                    ) : inCart ? (
                      <span className="rounded-full bg-ink/10 px-3 py-1 text-sm text-ink">
                        Đã trong giỏ
                      </span>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addToCart([ingredient])}
                        loading={addingIds.includes(ingredient.id)}
                      >
                        Thêm vào giỏ
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-ink/70">Chưa có dữ liệu nguyên liệu.</p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-ink">Cách chế biến</h2>

        {dish.steps?.length > 0 ? (
          <ol className="space-y-4">
            {dish.steps.map((step, index) => (
              <li
                key={step.step_number}
                style={stagger(index, 70)}
                className="flex animate-fade-up gap-5 border-t border-ink/10 py-6"
              >
                <span className="w-10 shrink-0 font-serif text-xl italic text-brick-deep">
                  {String(step.step_number).padStart(2, "0")}
                </span>

                <p className="leading-7 text-ink/85">{step.instruction}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-ink/70">Chưa có hướng dẫn chế biến.</p>
        )}
      </section>

      {confirmDelete && (
        <ConfirmModal
          title="Xóa món ăn?"
          message={`Món "${dish.name}" cùng nguyên liệu và các bước sẽ bị xóa vĩnh viễn.`}
          onConfirm={handleDelete}
          onClose={() => setConfirmDelete(false)}
        />
      )}
    </div>
  );
}

export default DishDetail;
