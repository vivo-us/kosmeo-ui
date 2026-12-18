import { GalleryPage } from "@/features/gallery/components/gallery-page";
import { COMPONENT_LIBRARY } from "@/features/gallery/utils/categories";
import { paths } from "@/config/paths";

const GalleryRoute = () => (
  <GalleryPage
    library={COMPONENT_LIBRARY}
    getHref={paths.app.gallery.getHref}
  />
);

export default GalleryRoute;
