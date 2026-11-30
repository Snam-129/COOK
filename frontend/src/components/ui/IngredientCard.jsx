function IngredientCard({ ingredient }) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <h2 className="font-semibold text-gray-900">{ingredient.name}</h2>

      <span className="mt-2 inline-block rounded-full bg-green-100 px-3 py-1 text-sm text-green-700">
        {ingredient.category || "Uncategorized"}
      </span>
    </div>
  );
}

export default IngredientCard;
