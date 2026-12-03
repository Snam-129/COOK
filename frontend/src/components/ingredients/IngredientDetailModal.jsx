import { useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { ErrorState, Skeleton } from "../ui/Feedback";
import { buttonClasses } from "../ui/buttonStyles";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getIngredientById } from "../../services/ingredients.service";
import { addPantryItem } from "../../services/pantry.service";
import { addShoppingListItem } from "../../services/shoppingList.service";
import { categoryTone } from "../../utils/constants";

function IngredientDetailModal({ id, onClose }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(() => getIngredientById(id), [id]);

  const [quantity, setQuantity] = useState("1");
  const [busy, setBusy] = useState("");

  const run = async (kind) => {
    if (!quantity.trim()) {
      toast.error("Vui lòng nhập số lượng");
      return;
    }

    try {
      setBusy(kind);
      if (kind === "pantry") {
        await addPantryItem({ ingredient_id: id, quantity: quantity.trim(), is_low: false });
        toast.success("Đã thêm vào kho của bạn");
      } else {
        await addShoppingListItem({ ingredient_id: id, quantity: quantity.trim() });
        toast.success("Đã thêm vào giỏ đi chợ");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <Modal title={data?.name || "Nguyên liệu"} onClose={onClose}>
      {loading && <Skeleton className="h-24" />}
      {!loading && error && <ErrorState message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <span className={`rounded-full px-3 py-1 text-sm ${categoryTone(data.category)}`}>
              {data.category || "Chưa phân loại"}
            </span>
            {Boolean(data.is_popular) && (
              <span className="rounded-full bg-ink/10 px-3 py-1 text-sm text-ink">
                Phổ biến
              </span>
            )}
          </div>

          {isAuthenticated ? (
            <>
              <Input
                label="Số lượng"
                placeholder="VD: 500g, 2 quả"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" loading={busy === "cart"} onClick={() => run("cart")}>
                  Thêm vào giỏ
                </Button>
                <Button loading={busy === "pantry"} onClick={() => run("pantry")}>
                  Thêm vào kho
                </Button>
              </div>
            </>
          ) : (
            <Link to="/login" className={`${buttonClasses("primary")} w-full`}>
              Đăng nhập để thêm vào kho hoặc giỏ
            </Link>
          )}
        </div>
      )}
    </Modal>
  );
}

export default IngredientDetailModal;
