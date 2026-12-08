export function formatUserRating(value: number): string {
  const rating = Number(value);
  return rating === Math.floor(rating) ? String(rating) : String(rating).replace(".", ",");
}

/** Fundo e texto da nota. O 10 mantém o amarelo com texto preto. */
export function ratingBadgeClass(value: number): string {
  if (value <= 2.5) return "border-red-600 bg-red-600 text-white";
  if (value <= 4.5) return "border-orange-500 bg-orange-500 text-white";
  if (value <= 7.5) return "border-blue-600 bg-blue-600 text-white";
  if (value < 10) return "border-green-600 bg-green-600 text-white";
  return "border-primary bg-primary text-primary-foreground";
}
