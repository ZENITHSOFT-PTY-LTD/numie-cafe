// Menu categories, in the order they appear on the menu page.
// Each menu item picks one with `category:` in its Markdown file (content/menu/*.md),
// spelled the same as `name` here. Items with a category not listed here appear
// after these ones; items with no category appear under "Other".

export type MenuCategory = {
  name: string;
  /** Short note shown under the category heading (optional) */
  note?: string;
};

export const menuCategories: MenuCategory[] = [
  { name: "Quick Bites" },
  { name: "Breakfast & Lunch" },
  {
    name: "Gluten Free",
    note: "Not suitable for coeliac customers due to shared preparation areas.",
  },
  { name: "Fried Bites" },
  { name: "Sourdough Toasties" },
  { name: "Bagels" },
  { name: "Hot Drinks" },
  { name: "Cold Drinks" },
  { name: "Milkshakes" },
  { name: "Smoothies" },
  { name: "Matcha", note: "Ceremonial grade." },
];
