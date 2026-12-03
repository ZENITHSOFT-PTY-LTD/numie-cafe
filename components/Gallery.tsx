import Image from "next/image";
import { galleryPhotos } from "@/config/gallery";
import { getProducts } from "@/lib/products";

const GRID = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4";

/** Product photos from config/gallery.ts, captioned with the menu item's name. */
export async function Gallery() {
  const products = await getProducts();
  const names = new Map(products.map((p) => [p.slug, p.name]));

  return (
    <div className={GRID}>
      {galleryPhotos.map((photo) => {
        const caption = photo.item ? names.get(photo.item) : undefined;
        return (
          <figure key={photo.src}>
            <Image
              src={photo.src}
              alt={photo.alt}
              width={550}
              height={440}
              sizes="(min-width: 1152px) 270px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="aspect-[5/4] w-full rounded-2xl object-cover shadow-sm"
            />
            {caption && (
              <figcaption className="mt-2 text-sm font-medium">{caption}</figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}

export function GallerySkeleton() {
  return (
    <div className={GRID} aria-busy>
      {galleryPhotos.map((photo) => (
        <div key={photo.src} className="aspect-[5/4] animate-pulse rounded-2xl bg-brand-50" />
      ))}
    </div>
  );
}
