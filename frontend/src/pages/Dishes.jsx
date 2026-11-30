import { useEffect, useState } from "react";
import { getDishes } from "../services/dishes.service";
import DishCard from "../components/ui/DishCard";

function Dishes() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Tất cả");

  useEffect(() => {
    const fetchDishes = async () => {
      try {
        setLoading(true);
        const data = await getDishes();
        setDishes(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDishes();
  }, []);

  if (loading) {
    return <p className="p-4">Loading dishes...</p>;
  }

  if (error) {
    return (
      <p role="alert" className="p-4 text-red-500">
        {error}
      </p>
    );
  }

  if (dishes.length === 0) {
    return <p className="p-4">No dishes found.</p>;
  }

  const filteredDishes = dishes.filter((dish) => {
    const matchesSearch = dish.name
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    const matchesDifficulty =
      selectedDifficulty === "Tất cả" || dish.difficulty === selectedDifficulty;

    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="p-4">
      <h1 className="mb-4 text-2xl font-bold">Dishes</h1>

      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Tìm món ăn..."
        aria-label="Tìm món ăn"
        className="mb-6 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
      />

      <div className="mb-6">
        <label
          htmlFor="difficulty"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          Lọc theo độ khó
        </label>

        <select
          id="difficulty"
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 sm:w-64"
        >
          <option value="Tất cả">Tất cả độ khó</option>
          <option value="Dễ">Dễ</option>
          <option value="Trung bình">Trung bình</option>
          <option value="Khó">Khó</option>
        </select>
      </div>

      {filteredDishes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">Không tìm thấy món ăn phù hợp.</p>
      )}
    </div>
  );
}

export default Dishes;
