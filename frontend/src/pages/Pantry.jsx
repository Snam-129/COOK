import { useState } from "react";
import PantryStock from "../components/pantry/PantryStock";
import PantrySuggestions from "../components/pantry/PantrySuggestions";
import { PageHeader } from "../components/ui/Feedback";

const TABS = [
  { value: "stock", label: "Kho nguyên liệu" },
  { value: "suggestions", label: "Gợi ý món" },
];

function Pantry() {
  const [tab, setTab] = useState("stock");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Kho của tôi"
        subtitle="Nguyên liệu bạn đang có và những món có thể nấu từ đó."
      />

      <div className="mb-6 flex gap-6 border-b border-ink/10" role="tablist">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => setTab(item.value)}
            className={`relative pb-3 font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:rounded-full after:bg-brick after:transition-transform after:duration-300 ${
              tab === item.value
                ? "text-ink after:scale-x-100"
                : "text-ink/70 after:scale-x-0 hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div key={tab} className="animate-fade-in">
        {tab === "stock" ? <PantryStock /> : <PantrySuggestions />}
      </div>
    </div>
  );
}

export default Pantry;
