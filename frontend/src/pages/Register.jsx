import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthCard from "../components/ui/AuthCard";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";
import { registerUser } from "../services/auth.service";
import { validateRegisterForm } from "../utils/validation";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateRegisterForm(form);
    setErrors(validationErrors);
    setServerError("");

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setLoading(true);
      await registerUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (error) {
      setServerError(error.message);
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Tạo tài khoản"
      subtitle="Tham gia COOK để lưu kho bếp và danh sách đi chợ"
      footer={
        <>
          Đã có tài khoản?{" "}
          <Link to="/login" className="font-semibold text-brick-deep hover:underline">
            Đăng nhập
          </Link>
        </>
      }
    >
      {serverError && (
        <p role="alert" className="mb-4 animate-pop rounded-lg bg-brick/10 px-4 py-3 text-sm text-brick-deep">
          {serverError}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Tên"
          placeholder="Tên hiển thị của bạn"
          autoComplete="name"
          value={form.name}
          onChange={handleChange("name")}
          error={errors.name}
        />

        <Input
          label="Email"
          type="email"
          placeholder="ban@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange("email")}
          error={errors.email}
        />

        <Input
          label="Mật khẩu"
          type="password"
          placeholder="Ít nhất 6 ký tự"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange("password")}
          error={errors.password}
        />

        <Input
          label="Nhập lại mật khẩu"
          type="password"
          placeholder="Nhập lại mật khẩu"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange("confirmPassword")}
          error={errors.confirmPassword}
        />

        <Button type="submit" variant="dark" size="lg" className="w-full" loading={loading}>
          {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
        </Button>
      </form>
    </AuthCard>
  );
}

export default Register;
