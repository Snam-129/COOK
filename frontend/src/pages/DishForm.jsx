import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { useToast } from "../context/ToastContext";
import { createDish, getDishById, updateDish } from "../services/dishes.service";
import { getIngredients } from "../services/ingredients.service";
import { getMoods } from "../services/moods.service";
import Button from "../components/ui/Button";
import Input, { Select, Textarea } from "../components/ui/Input";
import { CardGridSkeleton, ErrorState, PageHeader } from "../components/ui/Feedback";
import { DIFFICULTIES, INGREDIENT_TYPES } from "../utils/constants";
import { validateDishForm } from "../utils/validation";

let rowCounter = 0;
const nextKey = () => ++rowCounter;

const newIngredientRow = () => ({
  key: nextKey(),
  ingredient_id: "",
  quantity: "",
  ingredient_type: INGREDIENT_TYPES[0],
});
const newStepRow = (text = "") => ({ key: nextKey(), text });

function buildInitial(dish) {
  if (!dish) {
    return {
      name: "",
      description: "",
      cooking_time: "",
      difficulty: DIFFICULTIES[0],
      moods: [],
      ingredients: [newIngredientRow()],
      steps: [newStepRow()],
    };
  }

  const ingredients = (dish.ingredients || []).map((item) => ({
    key: nextKey(),
    ingredient_id: String(item.id),
    quantity: item.quantity || "",
    ingredient_type: item.ingredient_type || INGREDIENT_TYPES[0],
  }));
  const steps = (dish.steps || []).map((step) => newStepRow(step.instruction));

  return {
    name: dish.name || "",
    description: dish.description || "",
    cooking_time: dish.cooking_time ?? "",
    difficulty: dish.difficulty || DIFFICULTIES[0],
    moods: (dish.moods || []).map((mood) => mood.id),
    ingredients: ingredients.length ? ingredients : [newIngredientRow()],
    steps: steps.length ? steps : [newStepRow()],
  };
}

function DishEditor({ dish, ingredientOptions, moodOptions }) {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(() => buildInitial(dish));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const updateRow = (field, key, patch) =>
    setForm((current) => ({
      ...current,
      [field]: current[field].map((row) => (row.key === key ? { ...row, ...patch } : row)),
    }));

  const addRow = (field, row) =>
    setForm((current) => ({ ...current, [field]: [...current[field], row] }));

  const removeRow = (field, key) =>
    setForm((current) => ({
      ...current,
      [field]:
        current[field].length > 1
          ? current[field].filter((row) => row.key !== key)
          : current[field],
    }));

  const toggleMood = (id) =>
    setForm((current) => ({
      ...current,
      moods: current.moods.includes(id)
        ? current.moods.filter((value) => value !== id)
        : [...current.moods, id],
    }));

  // Mỗi nguyên liệu chỉ được chọn một lần trong cùng một món
  const chosen = new Set(form.ingredients.map((row) => String(row.ingredient_id)).filter(Boolean));

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateDishForm(form);
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      toast.error("Hãy kiểm tra lại thông tin món ăn");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      cooking_time: Number(form.cooking_time),
      difficulty: form.difficulty,
      moods: form.moods,
      ingredients: form.ingredients
        .filter((row) => row.ingredient_id)
        .map((row) => ({
          ingredient_id: Number(row.ingredient_id),
          quantity: row.quantity.trim(),
          ingredient_type: row.ingredient_type.trim(),
        })),
      steps: form.steps
        .filter((row) => row.text.trim())
        .map((row, index) => ({ step_number: index + 1, instruction: row.text.trim() })),
    };

    try {
      setSaving(true);
      const result = dish ? await updateDish(dish.id, payload) : await createDish(payload);
      toast.success(dish ? "Đã lưu thay đổi" : "Đã tạo món ăn mới");
      navigate(`/dishes/${result.dish.id}`, { replace: true });
    } catch (error) {
      toast.error(error.message);
      setSaving(false);
    }
  };

  const sectionTitle = "mb-3 text-lg font-bold text-ink";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <section className="animate-fade-up space-y-4 rounded-2xl border border-ink/10 bg-paper p-5">
        <h2 className={sectionTitle}>Thông tin chung</h2>

        <Input
          label="Tên món"
          value={form.name}
          onChange={(event) => setField("name", event.target.value)}
          error={errors.name}
          placeholder="VD: Canh chua cá lóc"
        />

        <Textarea
          label="Mô tả"
          rows={3}
          value={form.description}
          onChange={(event) => setField("description", event.target.value)}
          placeholder="Giới thiệu ngắn về món ăn (không bắt buộc)"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Thời gian nấu (phút)"
            type="number"
            min="1"
            value={form.cooking_time}
            onChange={(event) => setField("cooking_time", event.target.value)}
            error={errors.cooking_time}
          />

          <Select
            label="Độ khó"
            value={form.difficulty}
            onChange={(event) => setField("difficulty", event.target.value)}
            error={errors.difficulty}
          >
            {DIFFICULTIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-ink/85">Hợp với tâm trạng</p>
          <div className="flex flex-wrap gap-2">
            {moodOptions.map((mood) => {
              const active = form.moods.includes(mood.id);

              return (
                <button
                  key={mood.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleMood(mood.id)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition duration-200 active:scale-95 ${
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-ink/20 bg-paper text-ink/85 hover:border-brick"
                  }`}
                >
                  {mood.name}
                </button>
              );
            })}
          </div>
          {errors.moods && (
            <p role="alert" className="mt-1 text-sm text-brick-deep">
              {errors.moods}
            </p>
          )}
        </div>
      </section>

      <section className="animate-fade-up rounded-2xl border border-ink/10 bg-paper p-5">
        <h2 className={sectionTitle}>Nguyên liệu</h2>

        <datalist id="ingredient-types">
          {INGREDIENT_TYPES.map((type) => (
            <option key={type} value={type} />
          ))}
        </datalist>

        <div className="space-y-3">
          {form.ingredients.map((row) => (
            <div
              key={row.key}
              className="grid animate-pop gap-2 rounded-xl bg-ink/5 p-3 sm:grid-cols-[1.5fr_1fr_1fr_auto]"
            >
              <Select
                aria-label="Nguyên liệu"
                value={row.ingredient_id}
                onChange={(event) =>
                  updateRow("ingredients", row.key, { ingredient_id: event.target.value })
                }
              >
                <option value="">Chọn nguyên liệu</option>
                {ingredientOptions
                  .filter(
                    (item) =>
                      String(item.id) === String(row.ingredient_id) || !chosen.has(String(item.id)),
                  )
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
              </Select>

              <Input
                aria-label="Định lượng"
                placeholder="Định lượng (VD: 200g)"
                value={row.quantity}
                onChange={(event) => updateRow("ingredients", row.key, { quantity: event.target.value })}
              />

              <Input
                aria-label="Loại nguyên liệu"
                list="ingredient-types"
                placeholder="Loại"
                value={row.ingredient_type}
                onChange={(event) =>
                  updateRow("ingredients", row.key, { ingredient_type: event.target.value })
                }
              />

              <Button
                variant="ghost"
                aria-label="Xóa nguyên liệu"
                disabled={form.ingredients.length === 1}
                onClick={() => removeRow("ingredients", row.key)}
              >
                ✕
              </Button>
            </div>
          ))}
        </div>

        {errors.ingredients && (
          <p role="alert" className="mt-2 text-sm text-brick-deep">
            {errors.ingredients}
          </p>
        )}

        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => addRow("ingredients", newIngredientRow())}
        >
          + Thêm nguyên liệu
        </Button>
      </section>

      <section className="animate-fade-up rounded-2xl border border-ink/10 bg-paper p-5">
        <h2 className={sectionTitle}>Cách chế biến</h2>

        <ol className="space-y-3">
          {form.steps.map((row, index) => (
            <li key={row.key} className="flex animate-pop items-start gap-3">
              <span className="mt-2 w-8 shrink-0 font-serif text-lg italic text-brick-deep">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="flex-1">
                <Textarea
                  aria-label={`Bước ${index + 1}`}
                  rows={2}
                  placeholder={`Mô tả bước ${index + 1}`}
                  value={row.text}
                  onChange={(event) => updateRow("steps", row.key, { text: event.target.value })}
                />
              </div>

              <Button
                variant="ghost"
                aria-label={`Xóa bước ${index + 1}`}
                disabled={form.steps.length === 1}
                onClick={() => removeRow("steps", row.key)}
                className="mt-1"
              >
                ✕
              </Button>
            </li>
          ))}
        </ol>

        {errors.steps && (
          <p role="alert" className="mt-2 text-sm text-brick-deep">
            {errors.steps}
          </p>
        )}

        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => addRow("steps", newStepRow())}
        >
          + Thêm bước
        </Button>
      </section>

      <div className="flex justify-end gap-3">
        <Link
          to={dish ? `/dishes/${dish.id}` : "/dishes"}
          className="inline-flex items-center rounded-lg px-4 py-2 font-medium text-ink/75 transition hover:bg-ink/10"
        >
          Hủy
        </Link>
        <Button type="submit" size="lg" loading={saving}>
          {dish ? "Lưu thay đổi" : "Tạo món ăn"}
        </Button>
      </div>
    </form>
  );
}

function DishForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const ingredients = useFetch(getIngredients, []);
  const moods = useFetch(getMoods, []);
  const dish = useFetch(() => (isEdit ? getDishById(id) : Promise.resolve(null)), [id]);

  const error = ingredients.error || moods.error || dish.error;
  const ready = !ingredients.loading && !moods.loading && !dish.loading;

  const retry = () => {
    ingredients.reload();
    moods.reload();
    dish.reload();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link to={isEdit ? `/dishes/${id}` : "/dishes"} className="mb-4 inline-block text-brick-deep hover:underline">
        ← Quay lại
      </Link>

      <PageHeader
        title={isEdit ? "Sửa món ăn" : "Thêm món ăn"}
        subtitle="Điền thông tin món, nguyên liệu và các bước chế biến."
      />

      {error && <ErrorState message={error} onRetry={retry} />}

      {!error && !ready && <CardGridSkeleton count={3} height="h-48" className="space-y-4" />}

      {!error && ready && (
        <DishEditor
          key={id || "new"}
          dish={dish.data}
          ingredientOptions={ingredients.data || []}
          moodOptions={moods.data || []}
        />
      )}
    </div>
  );
}

export default DishForm;
