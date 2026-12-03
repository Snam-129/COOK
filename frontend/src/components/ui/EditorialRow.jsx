import { Link } from "react-router-dom";
import Reveal from "./Reveal";

// Một dòng kiểu tạp chí: số thứ tự · tiêu đề + mô tả · (aside) · mũi tên khi hover
function EditorialRow({ to, index, title, meta, aside }) {
  return (
    <Reveal as="li" index={index}>
      <Link
        to={to}
        className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-7 sm:grid-cols-[3.75rem_1fr_auto_2.5rem] sm:gap-5 sm:py-8"
      >
        <span className="font-serif text-lg italic text-ink/70">
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="min-w-0 transition-transform duration-500 ease-out group-hover:translate-x-3.5">
          <div className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl">{title}</div>
          {meta && <div className="mt-1.5 text-sm font-light text-ink/70">{meta}</div>}
        </div>

        <div>{aside}</div>

        <span
          aria-hidden="true"
          className="hidden -translate-x-2.5 text-2xl text-brick opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block"
        >
          →
        </span>
      </Link>
    </Reveal>
  );
}

export default EditorialRow;
