import { useState } from "react";
import Modal from "../ui/Modal";
import Input, { Select } from "../ui/Input";
import Button from "../ui/Button";
import IngredientPicker from "../ui/IngredientPicker";
import { useToast } from "../../context/ToastContext";
import { addPantryItem, createAndAddPantryItem } from "../../services/pantry.service";
import { CATEGORIES } from "../../utils/constants";

function AddPantryModal({ onClose, onAdded }) {
  const toast = useToast();

  const [mode, setMode] = useState("existing");
  const [ingredientId, setIngredientId] = useState(null);
  const [custom, setCustom] = useState({ name: "", category: CATEGORIES[0] });
  const [quantity, setQuantity] = useState("");
  const [isLow, setIsLow] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (mode === "existing" && !ingredientId) {
      setError("Hãy chọn một nguyên liệu trong danh sách");
      return;
    }
    if (mode === "custom" && !custom.name.trim()) {
      setError("Vui lòng nhập tên nguyên liệu");
      return;
    }
    if (!quantity.trim()) {
      setError("Vui lòng nhập số lượng");
      return;
    }

    try {
      setSaving(true);

      if (mode === "existing") {
        await addPantryItem({ ingredient_id: ingredientId, quantity: quantity.trim(), is_low: isLow });
      } else {
        await createAndAddPantryItem({
          name: custom.name.trim(),
          category: custom.category,
          quantity: quantity.trim(),
          is_low: isLow,
        });
      }

      toast.success("Đã thêm vào kho");
      onAdded();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const tab = (active) =>
    `flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition duration-200 ${
      active ? "bg-paper text-ink" : "text-ink/70 hover:text-ink"
    }`;

  return (
    <Modal title="Thêm vào kho" onClose={onClose}>
      <div className="mb-4 flex gap-1 rounded-lg bg-ink/10 p-1" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "existing"}
          className={tab(mode === "existing")}
          onClick={() => switchMode("existing")}
        >
          Chọn có sẵn
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "custom"}
          className={tab(mode === "custom")}
          onClick={() => switchMode("custom")}
        >
          Tạo nguyên liệu mới
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {mode === "existing" ? (
          <IngredientPicker
            value={ingredientId}
            onChange={(id) => {
              setIngredientId(id);
              setError("");
            }}
          />
        ) : (
          <>
            <Input
              label="Tên nguyên liệu"
              value={custom.name}
              onChange={(event) => setCustom((current) => ({ ...current, name: event.target.value }))}
              placeholder="VD: Nấm hương"
            />
            <Select
              label="Danh mục"
              value={custom.category}
              onChange={(event) =>
                setCustom((current) => ({ ...current, category: event.target.value }))
              }
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </>
        )}

        <Input
          label="Số lượng"
          placeholder="VD: 500g, 2 quả, 1 bó"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
        />

        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink/85">
          <input
            type="checkbox"
            checked={isLow}
            onChange={(event) => setIsLow(event.target.checked)}
            className="h-4 w-4 accent-brick"
          />
          Đánh dấu là sắp hết
        </label>

        {error && (
          <p role="alert" className="animate-fade-in text-sm text-brick-deep">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" loading={saving}>
            Thêm vào kho
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default AddPantryModal;
