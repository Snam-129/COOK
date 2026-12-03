export const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};

  if (!email.trim()) {
    errors.email = "Vui lòng nhập email";
  } else if (!validateEmail(email.trim())) {
    errors.email = "Email không hợp lệ";
  }

  if (!password) {
    errors.password = "Vui lòng nhập mật khẩu";
  }

  return errors;
};

export const validateRegisterForm = ({ name, email, password, confirmPassword }) => {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Vui lòng nhập tên";
  }

  if (!email.trim()) {
    errors.email = "Vui lòng nhập email";
  } else if (!validateEmail(email.trim())) {
    errors.email = "Email không hợp lệ";
  }

  if (!password) {
    errors.password = "Vui lòng nhập mật khẩu";
  } else if (password.length < 6) {
    errors.password = "Mật khẩu cần ít nhất 6 ký tự";
  }

  if (confirmPassword !== undefined && confirmPassword !== password) {
    errors.confirmPassword = "Mật khẩu nhập lại không khớp";
  }

  return errors;
};

export const validateProfileForm = ({ name, email }) => {
  const errors = {};

  if (!name.trim()) errors.name = "Vui lòng nhập tên";

  if (!email.trim()) {
    errors.email = "Vui lòng nhập email";
  } else if (!validateEmail(email.trim())) {
    errors.email = "Email không hợp lệ";
  }

  return errors;
};

export const validateDishForm = ({ name, cooking_time, difficulty, moods, ingredients, steps }) => {
  const errors = {};

  if (!name.trim()) errors.name = "Vui lòng nhập tên món";

  const time = Number(cooking_time);
  if (String(cooking_time).trim() === "" || !Number.isInteger(time) || time <= 0) {
    errors.cooking_time = "Thời gian nấu là số phút nguyên dương";
  }

  if (!difficulty) errors.difficulty = "Chọn độ khó";

  if (moods.length === 0) errors.moods = "Chọn ít nhất một tâm trạng";

  const filled = ingredients.filter((item) => item.ingredient_id || item.quantity.trim());
  if (filled.length === 0) {
    errors.ingredients = "Thêm ít nhất một nguyên liệu";
  } else if (
    filled.some(
      (item) => !item.ingredient_id || !item.quantity.trim() || !item.ingredient_type.trim(),
    )
  ) {
    errors.ingredients = "Mỗi nguyên liệu cần có tên, định lượng và loại";
  }

  if (!steps.some((step) => step.text.trim())) {
    errors.steps = "Thêm ít nhất một bước chế biến";
  }

  return errors;
};
