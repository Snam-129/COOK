const pool = require("../../config/database");

const getMoods = async () => {
  const [rows] = await pool.query(`
    SELECT
      id,
      name
    FROM moods
    ORDER BY id
  `);

  return rows;
};

const getDishesByMood = async (moodId) => {
  const [rows] = await pool.query(
    `
    SELECT
      d.id,
      d.name,
      d.description,
      d.cooking_time,
      d.difficulty
    FROM dish_moods dm
    JOIN dishes d
      ON dm.dish_id = d.id
    WHERE dm.mood_id = ?
    ORDER BY d.id
    `,
    [moodId],
  );

  return rows;
};

module.exports = {
  getMoods,
  getDishesByMood,
};
