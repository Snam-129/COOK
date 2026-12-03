import { useState } from "react";
import useFetch from "../hooks/useFetch";
import { getIngredients, getPopularIngredients } from "../services/ingredients.service";
import IngredientCard from "../components/ui/IngredientCard";
import IngredientDetailModal from "../components/ingredients/IngredientDetailModal";
import Input from "../components/ui/Input";
import { CardGridSkeleton, EmptyState, ErrorState, PageHeader } from "../components/ui/Feedback";
import { normalize } from "../utils/text";

const ALL = "Tất cả";

function Ingredients() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL);
  const [selectedId, setSelectedId] = useState(null);

  const all = useFetch(getIngredients, []);
  const popular = useFetch(() => getPopularIngredients().catch(() => []), []);

  const ingredients = all.data || [];
  const categories = [ALL, ...new Set(ingredients.map((item) => item.category).filter(Boolean))];

  const keyword = normalize(search);
  const filtered = ingredients.filter(
    (item) =>
      normalize(item.name).includes(keyword) &&
      (selectedCategory === ALL || item.category === selectedCategory),
  );

  const showPopular = (popular.data || []).length > 0 && !keyword && selectedCategory === ALL;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <PageHeader title="Nguyên liệu" subtitle="Bấm vào một nguyên liệu để xem và thêm vào kho hoặc giỏ." />

      {all.loading && <CardGridSkeleton count={9} height="h-24" />}

      {!all.loading && all.error && <ErrorState message={all.error} onRetry={all.reload} />}

      {!all.loading && !all.error && ingredients.length === 0 && (
        <EmptyState
          title="Chưa có nguyên liệu"
          text="Nguyên liệu sẽ xuất hiện ở đây khi có dữ liệu."
        />
      )}

      {!all.loading && !all.error && ingredients.length > 0 && (
        <>
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm nguyên liệu..."
            aria-label="Tìm nguyên liệu"
          />

          <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="Lọc theo danh mục">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={category === selectedCategory}
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition duration-200 active:scale-95 ${
                  category === selectedCategory
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/20 bg-paper text-ink/85 hover:border-brick hover:text-brick-deep"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {showPopular && (
            <section className="mt-6">
              <h2 className="mb-3 text-xl font-semibold text-ink">Nguyên liệu phổ biến</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {popular.data.map((ingredient, index) => (
                  <IngredientCard
                    key={ingredient.id}
                    ingredient={ingredient}
                    index={index}
                    onClick={() => setSelectedId(ingredient.id)}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="mt-8">
            <h2 className="mb-3 text-xl font-semibold text-ink">
              {showPopular ? "Tất cả nguyên liệu" : `${filtered.length} nguyên liệu`}
            </h2>

            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((ingredient, index) => (
                  <IngredientCard
                    key={ingredient.id}
                    ingredient={ingredient}
                    index={index}
                    onClick={() => setSelectedId(ingredient.id)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-ink/70">Không tìm thấy nguyên liệu phù hợp.</p>
            )}
          </section>
        </>
      )}

      {selectedId && (
        <IngredientDetailModal id={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}

export default Ingredients;
