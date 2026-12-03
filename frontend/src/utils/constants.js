export const DIFFICULTIES = ["Dễ", "Trung bình", "Khó"];

// Khớp với ALLOWED_CATEGORIES ở backend (pantry.service.js)
export const CATEGORIES = [
  "Thịt",
  "Hải sản",
  "Sữa và trứng",
  "Rau củ",
  "Trái cây",
  "Ngũ cốc",
  "Thực phẩm thực vật",
  "Chất béo",
  "Gia vị",
  "Các loại đậu",
];

// Gợi ý cho ô "loại nguyên liệu" khi tạo món (cột ingredient_type)
export const INGREDIENT_TYPES = ["Nguyên liệu chính", "Nguyên liệu phụ", "Gia vị"];

// Chỉ dùng ink: độ khó thể hiện bằng độ đậm của viền/nền, không dùng thêm màu
export const difficultyStyle = {
  "Dễ": "border border-ink/30 text-ink",
  "Trung bình": "border border-ink/30 bg-ink/10 text-ink",
  "Khó": "border border-ink bg-ink text-paper",
};

export const categoryTone = () => "bg-ink/10 text-ink";

// Trễ animation theo thứ tự phần tử để danh sách hiện lần lượt
export const stagger = (index, step = 60, max = 10) => ({
  animationDelay: `${Math.min(index, max) * step}ms`,
});
