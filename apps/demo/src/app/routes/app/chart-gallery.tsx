import { GalleryPage } from "@/features/gallery/components/gallery-page";
import { CHART_LIBRARY } from "@/features/gallery/utils/categories";
import { paths } from "@/config/paths";

const ChartGalleryRoute = () => (
  <GalleryPage
    library={CHART_LIBRARY}
    getHref={paths.app.chartGallery.getHref}
  />
);

export default ChartGalleryRoute;
