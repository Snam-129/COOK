import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { getDishes } from "../services/dishes.service";
import EditorialRow from "../components/ui/EditorialRow";
import Input, { Select } from "../components/ui/Input";
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  PageHeader,
} from "../components/ui/Feedback";
import { buttonClasses } from "../components/ui/buttonStyles";
import { DIFFICULTIES, difficultyStyle } from "../utils/constants";
import { normalize } from "../utils/text";

function Dishes() {
  const [searchTerm, setSearchTerm] = useState("");
  const [difficulty, setDifficulty] = useState("");

  const dishes = useFetch(getDishes, []);

  const keyword = normalize(searchTerm);
  const filtered = (dishes.data || []).filter(
    (dish) =>
      normalize(dish.name).includes(keyword) &&
      (!difficulty || dish.difficulty === difficulty),
  );

  return (
    <div className="mx-auto max-w-[1100px] px-[6vw] py-12 sm:py-16">
      <PageHeader
        title="Món ăn"
        subtitle="Chọn món, xem công thức và thêm nguyên liệu còn thiếu vào giỏ đi chợ."
        action={
          <Link to="/dishes/new" className={buttonClasses("primary")}>
            Thêm món
          </Link>
        }
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-[1fr_16rem]">
        <Input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Tìm món ăn..."
          aria-label="Tìm món ăn"
        />

        <Select
          value={difficulty}
          onChange={(event) => setDifficulty(event.target.value)}
          aria-label="Lọc theo độ khó"
        >
          <option value="">Tất cả độ khó</option>
          {DIFFICULTIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
      </div>

      {dishes.loading && (
        <CardGridSkeleton count={4} height="h-24" className="space-y-3" />
      )}

      {!dishes.loading && dishes.error && (
        <ErrorState message={dishes.error} onRetry={dishes.reload} />
      )}

      {!dishes.loading && !dishes.error && (dishes.data || []).length === 0 && (
        <EmptyState
          title="Chưa có món ăn nào"
          text="Hãy thêm món đầu tiên của bạn."
          action={
            <Link to="/dishes/new" className={buttonClasses("primary")}>
              Thêm món
            </Link>
          }
        />
      )}

      {!dishes.loading && !dishes.error && (dishes.data || []).length > 0 && (
        <>
          <p className="mb-2 text-sm text-ink/70" aria-live="polite">
            {filtered.length} món
          </p>

          {filtered.length > 0 ? (
            <ul
              className={`reveal-list transition-opacity duration-200 ${
                dishes.refreshing ? "opacity-50" : ""
              }`}
            >
              {filtered.map((dish, index) => (
                <EditorialRow
                  key={dish.id}
                  to={`/dishes/${dish.id}`}
                  index={index}
                  title={dish.name}
                  meta={
                    [
                      dish.cooking_time != null
                        ? `${dish.cooking_time} phút`
                        : null,
                      dish.description,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Chưa có mô tả"
                  }
                  aside={
                    dish.difficulty && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${difficultyStyle[dish.difficulty] || "border border-ink/30"}`}
                      >
                        {dish.difficulty}
                      </span>
                    )
                  }
                />
              ))}
            </ul>
          ) : (
            <p className="text-ink/70">Không tìm thấy món ăn phù hợp.</p>
          )}
        </>
      )}
    </div>
  );
}

export default Dishes;
