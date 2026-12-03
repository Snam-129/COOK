import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { updateMe } from "../services/users.service";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import { PageHeader, Skeleton } from "../components/ui/Feedback";
import { formatDate } from "../utils/text";
import { validateProfileForm } from "../utils/validation";

function ProfileForm({ user }) {
  const { updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({ name: user.name || "", email: user.email || "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const changed = form.name.trim() !== user.name || form.email.trim() !== user.email;

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateProfileForm(form);
    setErrors(validation);
    setServerError("");

    if (Object.keys(validation).length > 0) return;

    try {
      setSaving(true);
      const result = await updateMe({ name: form.name.trim(), email: form.email.trim() });
      updateUser(result.user);
      toast.success("Đã lưu thông tin tài khoản");
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <p role="alert" className="animate-pop rounded-lg bg-brick/10 px-4 py-3 text-sm text-brick-deep">
          {serverError}
        </p>
      )}

      <Input label="Tên" value={form.name} onChange={handleChange("name")} error={errors.name} />
      <Input
        label="Email"
        type="email"
        value={form.email}
        onChange={handleChange("email")}
        error={errors.email}
      />

      <div className="flex justify-end">
        <Button type="submit" loading={saving} disabled={!changed}>
          Lưu thay đổi
        </Button>
      </div>
    </form>
  );
}

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6">
      <PageHeader title="Hồ sơ" subtitle="Thông tin tài khoản COOK của bạn." />

      <Card className="animate-fade-up p-6">
        {!user ? (
          <div className="space-y-4" aria-busy="true">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-2xl font-bold text-paper">
                {(user.name || "?").trim().charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="text-lg font-semibold text-ink">{user.name}</p>
                {user.created_at && (
                  <p className="text-sm text-ink/70">Tham gia từ {formatDate(user.created_at)}</p>
                )}
              </div>
            </div>

            <ProfileForm key={`${user.id}-${user.name}-${user.email}`} user={user} />
          </>
        )}
      </Card>

      <div className="mt-6 flex justify-end">
        <Button variant="outline" onClick={handleLogout}>
          Đăng xuất
        </Button>
      </div>
    </div>
  );
}

export default Profile;
