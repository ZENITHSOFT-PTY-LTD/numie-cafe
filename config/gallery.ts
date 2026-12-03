// Photos on the Gallery page and in the home page "Gallery" section, in display order.
// Put the photo in public/products/ and add it here. `item` is the menu file's
// name in content/menu/ (without .md); the caption shows that item's name.

export type GalleryPhoto = {
  /** Path under public/, e.g. "/products/flat-white.webp" */
  src: string;
  /** Describes the photo for screen readers */
  alt: string;
  /** Menu item slug, used for the caption (optional) */
  item?: string;
};

export const galleryPhotos: GalleryPhoto[] = [
  {
    src: "/products/goodfella-toastie.webp",
    alt: "Toasted sourdough sandwich cut in half, filled with falafel, spinach and sauce",
    item: "the-good-fella",
  },
  {
    src: "/products/cappuccino.webp",
    alt: "Cappuccino dusted with chocolate in a sage-green cup and saucer",
    item: "cappuccino",
  },
  {
    src: "/products/stacked-salami-toastie.webp",
    alt: "Golden sourdough toastie cut in half, filled with salami, tomato, spinach and melted cheese",
    item: "stacked-salami",
  },
  {
    src: "/products/iced-coffee.webp",
    alt: "Tall glass of iced coffee topped with a scoop of ice cream",
    item: "iced-coffee",
  },
  {
    src: "/products/ham-cheese-toastie.webp",
    alt: "Ham and melted cheese toastie on sourdough, stacked in two halves",
    item: "classic-ham-cheese",
  },
  {
    src: "/products/flat-white.webp",
    alt: "Flat white with leaf latte art in a sage-green cup and saucer",
    item: "flat-white",
  },
  {
    src: "/products/iced-latte.webp",
    alt: "Iced latte in a tall glass, espresso layered over milk and ice",
    item: "iced-latte",
  },
];
