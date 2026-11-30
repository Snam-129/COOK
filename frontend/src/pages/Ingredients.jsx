import { useEffect, useState } from "react";
import {
  getIngredients,
  getPopularIngredients,
} from "../services/ingredients.service";
import IngredientCard from "../components/ui/IngredientCard";


function Ingredients() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [popularIngredients, setPopularIngredients] = useState([]);

  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        setLoading(true);
        const [data, popularData] = await Promise.all([
  getIngredients(),
  getPopularIngredients(),
]);

setIngredients(data);
setPopularIngredients(popularData);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchIngredients();
  }, []);

  if (loading) {
  return (
    <div className="p-4 text-center text-gray-500">
      Loading ingredients...
    </div>
  );
}

  if (error) {
  return (
    <div
      role="alert"
      className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
    >
      <p className="font-semibold">Unable to load ingredients</p>
      <p className="mt-1 text-sm">{error}</p>
    </div>
  );
}

  if (ingredients.length === 0) {
  return (
    <div className="p-8 text-center">
      <h2 className="text-lg font-semibold">No ingredients yet</h2>
      <p className="mt-2 text-gray-500">
        Ingredients will appear here when available.
      </p>
    </div>
  );
}

  const categories = [
    "All",
    ...new Set(
      ingredients.map((ingredient) => ingredient.category).filter(Boolean),
    ),
  ];

  const filteredIngredients = ingredients.filter((ingredient) => {
    const matchesSearch = ingredient.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || ingredient.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Ingredients</h1>
      
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search ingredients..."
        className="mb-4 w-full rounded-lg border p-3"
      />

      <select
        value={selectedCategory}
        onChange={(e) => setSelectedCategory(e.target.value)}
        className="mb-4 w-full rounded-lg border bg-white p-3"
      >
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      {popularIngredients.length > 0 && (
  <section className="mb-8">
    <h2 className="mb-3 text-xl font-semibold">
      Popular Ingredients
    </h2>

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {popularIngredients.map((ingredient) => (
        <IngredientCard
          key={ingredient.id}
          ingredient={ingredient}
        />
      ))}
    </div>
  </section>
)}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredIngredients.length > 0 ? (
          filteredIngredients.map((ingredient) => (
            <IngredientCard key={ingredient.id} ingredient={ingredient} />
          ))
        ) : (
          <p className="text-gray-500">No matching ingredients found.</p>
        )}
      </div>
    </div>
  );
}

export default Ingredients;
