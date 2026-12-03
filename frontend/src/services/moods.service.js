import api from "./api";

export const getMoods = () => api("/moods");

export const getDishesByMood = (moodId) => api(`/moods/${moodId}/dishes`);
