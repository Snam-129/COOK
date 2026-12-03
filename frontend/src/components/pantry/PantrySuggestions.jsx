import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { useToast } from "../../context/ToastContext";
import { getPantrySuggestions } from "../../services/pantry.service";
import { getShoppingList } from "../../services/shoppingList.service";
import Button from "../ui/Button";
import { CardGridSkeleton, EmptyState, ErrorState } from "../ui/Feedback";
import { buttonClasses } from "../ui/buttonStyles";
import { addManyToCart } from "../../utils/cart";
import { difficultyStyle, stagger } from "../../utils/constants";

function SuggestionCard({ dish, index, cartIds, onAddMissing, adding }) {
  const addable = dish.missing_ingredients.filter((item) => !cartIds.has(Number(item.ingredient_id)));

  return (
    <article
      style={stagger(index, 70)}
      className="animate-fade-up rounded-2xl border border-ink/10 bg-paper p-5 transition duration-300 hover:-translate-y-1"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink">{dish.name}</h3>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${
            dish.can_make ? "bg-ink/10 text-ink" : "bg-brick/15 text-brick-deep"
          }`}
        >
          {dish.match_percentage}%
        </span>
      </div>

      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-ink/10"
        role="progressbar"
        aria-valuenow={dish.match_percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Mức độ đủ nguyên liệu"
      >
        <div
          style={{ width: `${dish.match_percentage}%`, animationDelay: `${index * 70 + 200}ms` }}
          className={`h-full origin-left animate-grow rounded-full ${
            dish.can_make ? "bg-ink" : "bg-brick"
          }`}
        />
      </div>

      <p className="mt-2 text-sm text-ink/75">
        Có {dish.matched_count}/{dish.total_ingredients} nguyên liệu
      </p>

      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {dish.cooking_time != null && (
          <span className="rounded-full bg-ink/10 px-3 py-1 text-ink/85">
            {dish.cooking_time} phút
          </span>
        )}
        {dish.difficulty && (
          <span className={`rounded-full px-3 py-1 ${difficultyStyle[dish.difficulty] || "bg-ink/10"}`}>
            {dish.difficulty}
          </span>
        )}
      </div>

      {!dish.can_make && (
        <div className="mt-3">
          <p className="text-sm font-medium text-ink/85">Còn thiếu:</p>
          <p className="mt-1 text-sm text-ink/75">
            {dish.missing_ingredients.map((item) => item.name).join(", ")}
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Link to={`/dishes/${dish.id}`} className={buttonClasses("primary", "sm")}>
          Xem công thức
        </Link>

        {!dish.can_make && (
          <Button
            variant="outline"
            size="sm"
            disabled={addable.length === 0}
            loading={adding}
            onClick={() => onAddMissing(dish, addable)}
          >
            {addable.length === 0 ? "Đã trong giỏ" : `Thêm ${addable.length} món thiếu vào giỏ`}
          </Button>
        )}
      </div>
    </article>
  );
}

function PantrySuggestions() {
  const toast = useToast();
  const suggestions = useFetch(getPantrySuggestions, []);
  const cart = useFetch(() => getShoppingList().catch(() => []), []);
  const [addingDishId, setAddingDishId] = useState(null);

  const cartIds = new Set(
    (cart.data || []).filter((item) => !item.is_completed).map((item) => Number(item.ingredient_id)),
  );

  const addMissing = async (dish, list) => {
    setAddingDishId(dish.id);
    const { ok, failed } = await addManyToCart(
      list.map((item) => ({ ingredient_id: item.ingredient_id, quantity: item.quantity })),
    );
    setAddingDishId(null);

    if (ok) toast.success(`Đã thêm ${ok} nguyên liệu vào giỏ đi chợ`);
    if (failed) toast.error(`Có ${failed} nguyên liệu chưa thêm được, hãy thử lại`);
    cart.reload();
  };

  if (suggestions.loading) return <CardGridSkeleton count={4} className="grid gap-4 sm:grid-cols-2" />;
  if (suggestions.error) return <ErrorState message={suggestions.error} onRetry={suggestions.reload} />;

  const { pantry_ingredient_count: count, ready_dishes: ready, partial_dishes: partial } =
    suggestions.data;

  if (count === 0) {
    return (
      <EmptyState
        title="Kho đang trống nên chưa có gợi ý"
        text="Thêm vài nguyên liệu vào kho, COOK sẽ tìm món bạn nấu được."
      />
    );
  }

  if (ready.length + partial.length === 0) {
    return (
      <EmptyState
        title="Chưa có món nào khớp"
        text="Nguyên liệu trong kho chưa xuất hiện trong món ăn nào. Thử thêm nguyên liệu khác."
      />
    );
  }

  const renderGroup = (title, list, offset = 0) =>
    list.length > 0 && (
      <section className="mt-6 first:mt-0">
        <h3 className="mb-3 text-lg font-semibold text-ink">
          {title} <span className="text-sm font-normal text-ink/70">({list.length})</span>
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((dish, index) => (
            <SuggestionCard
              key={dish.id}
              dish={dish}
              index={index + offset}
              cartIds={cartIds}
              adding={addingDishId === dish.id}
              onAddMissing={addMissing}
            />
          ))}
        </div>
      </section>
    );

  return (
    <div>
      {renderGroup("Nấu được ngay", ready)}
      {renderGroup("Gần đủ nguyên liệu", partial, ready.length)}
    </div>
  );
}

export default PantrySuggestions;
