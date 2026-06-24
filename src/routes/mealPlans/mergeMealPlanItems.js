/** Gộp các dòng cùng food_id — cộng quantity. */
export function mergeMealPlanItems(items) {
  const map = new Map();
  (items || []).forEach((it) => {
    if (!it?.food_id) return;
    const foodId = Number(it.food_id);
    const qty = Number(it.quantity || 1);
    if (map.has(foodId)) {
      const prev = map.get(foodId);
      map.set(foodId, { food_id: foodId, quantity: prev.quantity + qty });
    } else {
      map.set(foodId, { food_id: foodId, quantity: qty });
    }
  });
  return Array.from(map.values());
}
