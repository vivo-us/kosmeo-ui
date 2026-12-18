import { findGalleryCategory, type GalleryLibrary } from "../utils/categories";
import { Page, SectionHeader } from "@kosmeo-ui/react";
import { ComponentGallery } from "./component-gallery";
import { Navigate, useParams } from "react-router";

export const GalleryPage = ({
  library,
  getHref,
}: {
  library: GalleryLibrary;
  /** The route of one of the library's category pages. */
  getHref: (category: string) => string;
}) => {
  const category = findGalleryCategory(library, useParams().category);

  // The library's root, or an unknown category, lands on its first category.
  if (!category) {
    return <Navigate to={getHref(library.categories[0].slug)} replace />;
  }

  return (
    <Page padded gap="md" maxWidth="wide">
      <SectionHeader
        as="h1"
        preface={library.preface}
        title={category.title}
        subtitle={`${category.examples.length} example${category.examples.length === 1 ? "" : "s"}`}
      />
      <ComponentGallery key={category.slug} category={category} />
    </Page>
  );
};
