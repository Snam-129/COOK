import { useState } from "react";
import useDebounce from "../../hooks/useDebounce";
import useFetch from "../../hooks/useFetch";
import { useToast } from "../../context/ToastContext";
import { deletePantryItem, getPantry, updatePantryItem } from "../../services/pantry.service";
import Button from "../ui/Button";
import ConfirmModal from "../ui/ConfirmModal";
import Input from "../ui/Input";
import QuantityModal from "../ui/QuantityModal";
import AddPantryModal from "./AddPantryModal";
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  Pagination,
} from "../ui/Feedback";
import { categoryTone, stagger } from "../../utils/constants";

const PAGE_SIZE = 8;
const FILTERS = [
  { value: "all", label: "Tất cả" },
  { value: "low", label: "Sắp hết" },
  { value: "sufficient", label: "Còn đủ" },
];

function PantryRow({ item, index, busy, onToggle, onEdit, onDelete }) {
  const isLow = Boolean(item.is_low);

  return (
    <li
      style={stagger(index, 45)}
      className="flex animate-fade-up flex-wrap items-center gap-3 p-4"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink">{item.ingredient_name}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <span className={`rounded-full px-2.5 py-0.5 ${categoryTone(item.category)}`}>
            {item.category || "Chưa phân loại"}
          </span>
          <span className="text-ink/75">{item.quantity}</span>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={isLow}
        aria-label={`Đánh dấu ${item.ingredient_name} sắp hết`}
        disabled={busy}
        onClick={onToggle}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 disabled:opacity-60 ${
          isLow ? "bg-brick" : "bg-ink/25"
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-paper shadow transition-transform duration-300 ${
            isLow ? "translate-x-5" : ""
          }`}
        />
      </button>
      <span className="w-16 text-xs text-ink/70">{isLow ? "Sắp hết" : "Còn đủ"}</span>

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

function PantryGroup({ title, dot, group, onPage, renderRow }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-ink">
        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        {title}
        <span className="text-sm font-normal text-ink/70">({group.total})</span>
      </h3>

      {group.items.length > 0 ? (
        <ul className="divide-y divide-ink/10 overflow-hidden rounded-xl border border-ink/10 bg-paper">
          {group.items.map(renderRow)}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-ink/20 bg-paper p-4 text-sm text-ink/70">
          Chưa có nguyên liệu nào ở nhóm này.
        </p>
      )}

      <Pagination page={group.page} totalPages={group.totalPages} onChange={onPage} />
    </section>
  );
}

function PantryStock() {
  const toast = useToast();

  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput.trim(), 350);
  const [filter, setFilter] = useState("all");
  const [pages, setPages] = useState({ low: 1, sufficient: 1 });

  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const query = useFetch(
    () =>
      getPantry({
        search,
        filter,
        low_page: pages.low,
        sufficient_page: pages.sufficient,
        low_limit: PAGE_SIZE,
        sufficient_limit: PAGE_SIZE,
      }),
    [search, filter, pages.low, pages.sufficient],
  );

  const data = query.data;
  const resetPages = () => setPages({ low: 1, sufficient: 1 });

  const handleSearch = (event) => {
    setSearchInput(event.target.value);
    resetPages();
  };

  const handleFilter = (value) => {
    setFilter(value);
    resetPages();
  };

  // Item rời khỏi nhóm (đổi trạng thái / xóa): nếu là phần tử cuối của trang > 1 thì lùi một trang
  const afterItemLeavesGroup = (item) => {
    const key = item.is_low ? "low" : "sufficient";
    const group = data?.[key];

    if (group && group.items.length === 1 && group.page > 1) {
      setPages((current) => ({ ...current, [key]: current[key] - 1 }));
    }
    query.reload();
  };

  const toggleLow = async (item) => {
    try {
      setBusyId(item.id);
      await updatePantryItem(item.id, { is_low: !item.is_low });
      afterItemLeavesGroup(item);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
  };

  const saveQuantity = async (quantity) => {
    await updatePantryItem(editing.id, { quantity });
    toast.success("Đã cập nhật số lượng");
    setEditing(null);
    query.reload();
  };

  const confirmRemove = async () => {
    try {
      await deletePantryItem(removing.id);
      toast.success(`Đã xóa ${removing.ingredient_name} khỏi kho`);
      afterItemLeavesGroup(removing);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setRemoving(null);
    }
  };

  const renderRow = (item, index) => (
    <PantryRow
      key={item.id}
      item={item}
      index={index}
      busy={busyId === item.id}
      onToggle={() => toggleLow(item)}
      onEdit={() => setEditing(item)}
      onDelete={() => setRemoving(item)}
    />
  );

  const isEmptyPantry =
    data && filter === "all" && !search && data.low.total + data.sufficient.total === 0;
  const noMatch = data && !isEmptyPantry && data.items.length === 0 && !query.refreshing;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-48 flex-1">
          <Input
            type="search"
            placeholder="Tìm trong kho..."
            aria-label="Tìm trong kho"
            value={searchInput}
            onChange={handleSearch}
          />
        </div>
        <Button onClick={() => setShowAdd(true)}>+ Thêm nguyên liệu</Button>
      </div>

      <div className="mt-4 flex gap-2" role="group" aria-label="Lọc kho">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => handleFilter(item.value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition duration-200 active:scale-95 ${
              filter === item.value
                ? "border-ink bg-ink text-paper"
                : "border-ink/20 bg-paper text-ink/85 hover:border-brick hover:text-brick-deep"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {query.loading && (
        <div className="mt-6">
          <CardGridSkeleton count={4} height="h-16" className="space-y-3" />
        </div>
      )}

      {!query.loading && query.error && (
        <div className="mt-6">
          <ErrorState message={query.error} onRetry={query.reload} />
        </div>
      )}

      {isEmptyPantry && (
        <div className="mt-6">
          <EmptyState
            title="Kho của bạn đang trống"
            text="Thêm nguyên liệu đang có để COOK gợi ý những món bạn nấu được ngay."
            action={<Button onClick={() => setShowAdd(true)}>Thêm nguyên liệu đầu tiên</Button>}
          />
        </div>
      )}

      {noMatch && (
        <p className="mt-6 text-ink/70">Không tìm thấy nguyên liệu phù hợp trong kho.</p>
      )}

      {data && !query.error && !isEmptyPantry && (
        <div className={`transition-opacity duration-200 ${query.refreshing ? "opacity-50" : ""}`}>
          {(filter === "all" || filter === "low") && (data.low.total > 0 || filter === "low") && (
            <PantryGroup
              title="Sắp hết"
              dot="bg-brick"
              group={data.low}
              onPage={(page) => setPages((current) => ({ ...current, low: page }))}
              renderRow={renderRow}
            />
          )}

          {(filter === "all" || filter === "sufficient") &&
            (data.sufficient.total > 0 || filter === "sufficient") && (
              <PantryGroup
                title="Còn đủ"
                dot="bg-ink"
                group={data.sufficient}
                onPage={(page) => setPages((current) => ({ ...current, sufficient: page }))}
                renderRow={renderRow}
              />
            )}
        </div>
      )}

      {showAdd && (
        <AddPantryModal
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

      {removing && (
        <ConfirmModal
          title="Xóa khỏi kho?"
          message={`Bạn muốn xóa "${removing.ingredient_name}" khỏi kho của mình?`}
          onConfirm={confirmRemove}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}

export default PantryStock;
