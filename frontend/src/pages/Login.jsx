import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthCard from "../components/ui/AuthCard";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import GoogleLoginButton from "../components/ui/GoogleLoginButton";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../services/auth.service";
import { validateLoginForm } from "../utils/validation";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const { isAuthenticated, login } = useAuth();
  const location = useLocation();

  const from = location.state?.from;
  const target = from ? `${from.pathname}${from.search || ""}` : "/";

  if (isAuthenticated) {
    return <Navigate to={target} replace />;
  }

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateLoginForm(form);
    setErrors(validationErrors);
    setServerError("");

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setLoading(true);
      const data = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });
      login(data.token);
    } catch (error) {
      setServerError(error.message);
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Đăng nhập"
      subtitle="Đăng nhập vào tài khoản COOK của bạn"
      footer={
        <>
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="font-semibold text-brick-deep hover:underline"
          >
            Đăng ký
          </Link>
        </>
      }
    >
      {location.state?.registered && (
        <p className="mb-4 animate-fade-in rounded-lg bg-ink/5 px-4 py-3 text-sm text-ink">
          Tạo tài khoản thành công. Hãy đăng nhập để bắt đầu.
        </p>
      )}

      {from && !location.state?.registered && (
        <p className="mb-4 animate-fade-in rounded-lg bg-brick/10 px-4 py-3 text-sm text-brick-deep">
          Bạn cần đăng nhập để xem trang này.
        </p>
      )}

      {serverError && (
        <p
          role="alert"
          className="mb-4 animate-pop rounded-lg bg-brick/10 px-4 py-3 text-sm text-brick-deep"
        >
          {serverError}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
          placeholder="Nhập mật khẩu"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange("password")}
          error={errors.password}
        />

        <Button
          type="submit"
          variant="dark"
          size="lg"
          className="w-full"
          loading={loading}
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-ink/10" />
        <span className="text-xs uppercase tracking-widest text-ink/40">
          Hoặc
        </span>
        <div className="h-px flex-1 bg-ink/10" />
      </div>

      <GoogleLoginButton />
    </AuthCard>
  );
}

export default Login;
