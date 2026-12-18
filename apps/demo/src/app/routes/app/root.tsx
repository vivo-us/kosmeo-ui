import { MainErrorFallback } from "@/components/errors/main";
import { paths } from "@/config/paths";
import { Outlet } from "react-router";
import {
  DashboardLayout,
  type NavGroup,
} from "@/components/layouts/dashboard-layout";
import {
  CHART_LIBRARY,
  COMPONENT_LIBRARY,
  type GalleryLibrary,
} from "@/features/gallery/utils/categories";

export const ErrorBoundary = () => <MainErrorFallback />;

const libraryNavGroup = (
  library: GalleryLibrary,
  getHref: (category: string) => string
): NavGroup => ({
  label: library.title,
  links: library.categories.map((c) => ({
    label: c.title,
    href: getHref(c.slug),
    icon: c.icon,
  })),
});

// The shared layout can't import features, so the app hands it the gallery's
// libraries as sidebar groups.
const navGroups: NavGroup[] = [
  libraryNavGroup(COMPONENT_LIBRARY, paths.app.gallery.getHref),
  libraryNavGroup(CHART_LIBRARY, paths.app.chartGallery.getHref),
];

const AppRoot = () => (
  <DashboardLayout navGroups={navGroups}>
    <Outlet />
  </DashboardLayout>
);

export default AppRoot;
