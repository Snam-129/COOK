import { addShoppingListItem } from "../services/shoppingList.service";

// items: [{ ingredient_id, quantity }]
export async function addManyToCart(items) {
  const results = await Promise.allSettled(
    items.map((item) =>
      addShoppingListItem({
        ingredient_id: item.ingredient_id,
        quantity: String(item.quantity ?? "").trim() || "1",
      }),
    ),
  );

  const ok = results.filter((result) => result.status === "fulfilled").length;
  return { ok, failed: results.length - ok };
}
