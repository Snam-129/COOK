import { Link } from "react-router-dom";
import { EmptyState } from "../components/ui/Feedback";
import { buttonClasses } from "../components/ui/buttonStyles";

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <EmptyState
        title="Không tìm thấy trang này"
        text="Đường dẫn có thể đã sai hoặc trang đã được chuyển đi."
        action={
          <Link to="/" className={buttonClasses("primary")}>
            Về trang chủ
          </Link>
        }
      />
    </div>
  );
}

export default NotFound;
