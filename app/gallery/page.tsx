import type { Metadata } from "next";
import { Suspense } from "react";
import { Gallery, GallerySkeleton } from "@/components/Gallery";

export const metadata: Metadata = { title: "Gallery" };

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Gallery</h1>
      <p className="mt-2 text-muted">A look at what we make, fresh in store every day.</p>
      <div className="mt-10">
        <Suspense fallback={<GallerySkeleton />}>
          <Gallery />
        </Suspense>
      </div>
    </div>
  );
}
