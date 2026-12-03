import { useState } from "react";
import Input from "./Input";
import useFetch from "../../hooks/useFetch";
import { getIngredients } from "../../services/ingredients.service";
import { normalize } from "../../utils/text";

// Chọn một nguyên liệu có sẵn: value = id đang chọn, onChange(id)
function IngredientPicker({ value, onChange }) {
  const [term, setTerm] = useState("");
  const { data, loading, error } = useFetch(getIngredients, []);

  const keyword = normalize(term);
  const list = (data || [])
    .filter((ingredient) => normalize(ingredient.name).includes(keyword))
    .slice(0, 40);

  return (
    <div>
      <Input
        label="Nguyên liệu"
        placeholder="Tìm nguyên liệu..."
        value={term}
        onChange={(event) => setTerm(event.target.value)}
      />

      <div
        role="listbox"
        aria-label="Danh sách nguyên liệu"
        className="mt-2 max-h-48 space-y-1 overflow-y-auto rounded-lg border border-ink/10 p-1"
      >
        {loading && <p className="p-3 text-sm text-ink/70">Đang tải...</p>}
        {error && <p className="p-3 text-sm text-brick-deep">{error}</p>}
        {!loading && !error && list.length === 0 && (
          <p className="p-3 text-sm text-ink/70">Không tìm thấy nguyên liệu phù hợp.</p>
        )}

        {list.map((ingredient) => {
          const selected = value === ingredient.id;

          return (
            <button
              key={ingredient.id}
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => onChange(ingredient.id)}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition ${
                selected ? "bg-brick/15 font-medium text-brick-deep" : "hover:bg-ink/10"
              }`}
            >
              <span>{ingredient.name}</span>
              <span className="text-xs text-ink/70">{ingredient.category}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default IngredientPicker;
