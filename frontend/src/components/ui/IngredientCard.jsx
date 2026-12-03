import { categoryTone, stagger } from "../../utils/constants";

function IngredientCard({ ingredient, index = 0, onClick }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold text-ink">{ingredient.name}</h2>
        {Boolean(ingredient.is_popular) && (
          <span className="shrink-0 text-xs font-medium text-brick-deep">Phổ biến</span>
        )}
      </div>

      <span
        className={`mt-2 inline-block rounded-full px-3 py-1 text-sm ${categoryTone(ingredient.category)}`}
      >
        {ingredient.category || "Chưa phân loại"}
      </span>
    </>
  );

  const className =
    "block w-full animate-fade-up rounded-xl border border-ink/10 bg-paper p-4 text-left transition duration-300";

  if (!onClick) {
    return (
      <div style={stagger(index, 40)} className={className}>
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      style={stagger(index, 40)}
      className={`${className} cursor-pointer hover:-translate-y-1 hover:border-brick/50`}
    >
      {content}
    </button>
  );
}

export default IngredientCard;
