import { useState } from "react";
import useFetch from "../hooks/useFetch";
import { useToast } from "../context/ToastContext";
import {
  addShoppingListItem,
  deleteShoppingListItem,
  getShoppingList,
  updateShoppingListItem,
} from "../services/shoppingList.service";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import IngredientPicker from "../components/ui/IngredientPicker";
import Modal from "../components/ui/Modal";
import QuantityModal from "../components/ui/QuantityModal";
import { CardGridSkeleton, EmptyState, ErrorState, PageHeader } from "../components/ui/Feedback";
import { categoryTone, stagger } from "../utils/constants";

function AddItemModal({ onClose, onAdded }) {
  const toast = useToast();
  const [ingredientId, setIngredientId] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!ingredientId) {
      setError("Hãy chọn một nguyên liệu trong danh sách");
      return;
    }
    if (!quantity.trim()) {
      setError("Vui lòng nhập số lượng");
      return;
    }

    try {
      setSaving(true);
      await addShoppingListItem({ ingredient_id: ingredientId, quantity: quantity.trim() });
      toast.success("Đã thêm vào giỏ đi chợ");
      onAdded();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title="Thêm vào giỏ đi chợ" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <IngredientPicker
          value={ingredientId}
          onChange={(id) => {
            setIngredientId(id);
            setError("");
          }}
        />

        <Input
          label="Số lượng"
          placeholder="VD: 500g, 2 quả, 1 bó"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
        />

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
            Thêm vào giỏ
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ItemRow({ item, index, busy, onToggle, onEdit, onDelete }) {
  const done = Boolean(item.is_completed);

  return (
    <li style={stagger(index, 45)} className="flex animate-fade-up items-center gap-3 p-4">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`Đã mua ${item.ingredient_name}`}
        disabled={busy}
        onClick={onToggle}
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-sm font-bold text-paper transition duration-200 active:scale-90 disabled:opacity-60 ${
          done ? "border-ink bg-ink" : "border-ink/20 bg-paper hover:border-brick"
        }`}
      >
        <span className={`transition duration-200 ${done ? "scale-100 opacity-100" : "scale-0 opacity-0"}`}>
          ✓
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-medium transition-colors duration-300 ${
            done ? "text-ink/55 line-through" : "text-ink"
          }`}
        >
          {item.ingredient_name}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className={`rounded-full px-2.5 py-0.5 ${categoryTone(item.category)}`}>
            {item.category || "Chưa phân loại"}
          </span>
          <span className="text-ink/75">{item.quantity}</span>
        </div>
      </div>

      <div className="flex gap-1">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          Sửa
        </Button>
        <Button variant="ghost" size="sm" className="text-brick-deep hover:bg-brick/10" onClick={onDelete}>
          Xóa
        </Button>
      </div>
    </li>
  );
}

function ShoppingList() {
  const toast = useToast();
  const query = useFetch(getShoppingList, []);

  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [clearing, setClearing] = useState(false);

  const items = query.data || [];
  const pending = items.filter((item) => !item.is_completed);
  const done = items.filter((item) => item.is_completed);
  const percent = items.length ? Math.round((done.length / items.length) * 100) : 0;

  const replaceItem = (updated) =>
    query.mutate((list) => list.map((item) => (item.id === updated.id ? updated : item)));

  const toggle = async (item) => {
    try {
      setBusyId(item.id);
      const result = await updateShoppingListItem(item.id, {
        quantity: String(item.quantity),
        is_completed: !item.is_completed,
      });
      replaceItem(result.shoppingListItem);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  };

  const saveQuantity = async (quantity) => {
    const result = await updateShoppingListItem(editing.id, {
      quantity,
      is_completed: Boolean(editing.is_completed),
    });
    replaceItem(result.shoppingListItem);
    toast.success("Đã cập nhật số lượng");
    setEditing(null);
  };

  const remove = async (item) => {
    try {
      setBusyId(item.id);
      await deleteShoppingListItem(item.id);
      query.mutate((list) => list.filter((entry) => entry.id !== item.id));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  };

  const clearDone = async () => {
    setClearing(true);
    const results = await Promise.allSettled(done.map((item) => deleteShoppingListItem(item.id)));
    const failed = results.filter((result) => result.status === "rejected").length;
    setClearing(false);

    if (failed) toast.error(`Có ${failed} mục chưa xóa được`);
    else toast.success("Đã xóa các mục đã mua");
    query.reload();
  };

  const renderRows = (list) =>
    list.map((item, index) => (
      <ItemRow
        key={item.id}
        item={item}
        index={index}
        busy={busyId === item.id}
        onToggle={() => toggle(item)}
        onEdit={() => setEditing(item)}
        onDelete={() => remove(item)}
      />
    ));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Giỏ đi chợ"
        subtitle="Những thứ cần mua. Tick khi đã bỏ vào giỏ."
        action={<Button onClick={() => setShowAdd(true)}>+ Thêm nguyên liệu</Button>}
      />

      {query.loading && <CardGridSkeleton count={4} height="h-16" className="space-y-3" />}

      {!query.loading && query.error && <ErrorState message={query.error} onRetry={query.reload} />}

      {!query.loading && !query.error && items.length === 0 && (
        <EmptyState
          title="Giỏ đi chợ đang trống"
          text="Thêm nguyên liệu cần mua, hoặc mở một món ăn và thêm các nguyên liệu còn thiếu."
          action={<Button onClick={() => setShowAdd(true)}>Thêm nguyên liệu</Button>}
        />
      )}

      {!query.loading && !query.error && items.length > 0 && (
        <>
          <div className="mb-6 rounded-xl border border-ink/10 bg-paper p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-ink/85">
                Đã mua {done.length}/{items.length}
              </span>
              <span className="text-ink/70">{percent}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/10">
              <div
                style={{ width: `${percent}%` }}
                className="h-full rounded-full bg-brick transition-[width] duration-500 ease-out"
              />
            </div>
          </div>

          {pending.length > 0 && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-ink">
                Cần mua <span className="text-sm font-normal text-ink/70">({pending.length})</span>
              </h2>
              <ul className="divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10 bg-paper">
                {renderRows(pending)}
              </ul>
            </section>
          )}

          {pending.length === 0 && (
            <p className="animate-pop rounded-xl bg-ink/5 p-4 text-center font-medium text-ink">
              Bạn đã mua đủ mọi thứ trong danh sách.
            </p>
          )}

          {done.length > 0 && (
            <section className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink">
                  Đã mua <span className="text-sm font-normal text-ink/70">({done.length})</span>
                </h2>
                <Button variant="ghost" size="sm" loading={clearing} onClick={clearDone}>
                  Xóa các mục đã mua
                </Button>
              </div>
              <ul className="divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10 bg-paper">
                {renderRows(done)}
              </ul>
            </section>
          )}
        </>
      )}

      {showAdd && (
        <AddItemModal
          onClose={() => setShowAdd(false)}
          onAdded={() => {
            setShowAdd(false);
            query.reload();
          }}
        />
      )}

      {editing && (
        <QuantityModal
          title={`Số lượng ${editing.ingredient_name}`}
          initial={String(editing.quantity ?? "")}
          onSave={saveQuantity}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export default ShoppingList;
