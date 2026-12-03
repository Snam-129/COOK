import { useState } from "react";
import Modal from "./Modal";
import Input from "./Input";
import Button from "./Button";

// onSave(quantity) phải ném lỗi nếu thất bại; khi thành công component cha tự đóng modal
function QuantityModal({ title, initial = "", onSave, onClose }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!value.trim()) {
      setError("Vui lòng nhập số lượng");
      return;
    }

    try {
      setSaving(true);
      await onSave(value.trim());
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Số lượng"
          placeholder="VD: 500g, 2 quả, 1 bó"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError("");
          }}
          error={error}
          autoFocus
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" loading={saving}>
            Lưu
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default QuantityModal;
