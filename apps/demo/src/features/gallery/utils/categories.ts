import {
  faBell,
  faChartColumn,
  faChartLine,
  faChartPie,
  faCompass,
  faDatabase,
  faFileLines,
  faHandPointer,
  faKeyboard,
  faPalette,
  faTable,
  faTableCellsLarge,
  faTableColumns,
  faWindowRestore,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

export interface GalleryCategory {
  slug: string;
  title: string;
  icon: IconDefinition;
  /** `file` names a module in components/examples, without `.tsx`. */
  examples: { file: string; title: string }[];
}

/** A package's examples: one sidebar group, one page per category. */
export interface GalleryLibrary {
  /** The sidebar group's label. */
  title: string;
  /** Shown over each page's category title. */
  preface: string;
  categories: GalleryCategory[];
}

// @kosmeo-ui/react's own buckets (packages/react/src/components/*).
const COMPONENT_CATEGORIES: GalleryCategory[] = [
  {
    slug: "layout",
    title: "Layout",
    icon: faTableColumns,
    examples: [
      { file: "layout", title: "Page, Row, Col, Centered" },
      { file: "section-headers", title: "SectionHeader, BorderedSection" },
      { file: "cards", title: "Card" },
      { file: "auth-page", title: "AuthPage" },
      {
        file: "app-shell",
        title: "AppTopBar, AppTopBarLink, SectionLayout",
      },
    ],
  },
  {
    slug: "forms",
    title: "Forms",
    icon: faFileLines,
    examples: [
      { file: "forms", title: "Form, FormGrid, FormActions, FormError" },
      { file: "detail-fields", title: "DetailField" },
      { file: "info-rows", title: "InfoRow" },
    ],
  },
  {
    slug: "inputs",
    title: "Inputs",
    icon: faKeyboard,
    examples: [
      { file: "text-inputs", title: "Input, TextArea" },
      {
        file: "selects",
        title: "Select, MultiSelect, SearchSelect, LanguageSelect",
      },
      { file: "choices", title: "Checkbox, CheckboxGroup, RadioGroup, Switch" },
      {
        file: "date-and-phone-inputs",
        title: "DateInput, DateTimeInput, TimeInput, PhoneInput",
      },
      { file: "search-inputs", title: "Typeahead, SearchList" },
      { file: "color-picker", title: "ColorPicker" },
      { file: "rich-text-editor", title: "RichTextEditor" },
      { file: "file-inputs", title: "FileUpload, ImagePreview, FileDropZone" },
    ],
  },
  {
    slug: "buttons",
    title: "Buttons",
    icon: faHandPointer,
    examples: [{ file: "buttons", title: "Button, IconButton, Dropdown" }],
  },
  {
    slug: "overlays",
    title: "Overlays",
    icon: faWindowRestore,
    examples: [
      { file: "modals", title: "Modal, ConfirmationModal" },
      { file: "portal", title: "Portal" },
    ],
  },
  {
    slug: "feedback",
    title: "Feedback",
    icon: faBell,
    examples: [
      { file: "alerts", title: "Alert" },
      { file: "badges", title: "Badge" },
      {
        file: "loading-states",
        title: "Spinner, LoadingOverlay, EmptyState",
      },
      { file: "skeletons", title: "Skeleton" },
      { file: "toasts", title: "Toaster" },
      { file: "progress-bars", title: "ProgressBar" },
    ],
  },
  {
    slug: "data-display",
    title: "Data display",
    icon: faTable,
    examples: [
      { file: "tables", title: "Table, DataTable, RowActions" },
      { file: "infinite-scroll", title: "InfiniteScroll + useInfiniteCursor" },
      {
        file: "paged-table",
        title: "Table + TableFilters + Pagination + usePaginated",
      },
      { file: "stats", title: "StatCard, SummaryRow" },
      { file: "lists", title: "ListCard, ListRow, TagCard" },
      {
        file: "addresses-and-secrets",
        title: "AddressBlock, SecretDisplay, RecoveryCodeGrid",
      },
      { file: "color-swatches", title: "ColorSwatch" },
    ],
  },
  {
    slug: "navigation",
    title: "Navigation",
    icon: faCompass,
    examples: [
      { file: "tabs", title: "Tabs" },
      { file: "tab-buttons", title: "TabButton" },
      { file: "breadcrumbs-and-stepper", title: "Breadcrumbs, Stepper" },
      { file: "pagination", title: "Pagination" },
      {
        file: "sidebar",
        title: "Sidebar, SidebarNavGroup, SidebarNavLink",
      },
    ],
  },
];

// @kosmeo-ui/charts, grouped by kind of chart; its examples are in examples/charts.
const CHART_CATEGORIES: GalleryCategory[] = [
  {
    slug: "line-and-area",
    title: "Line and area",
    icon: faChartLine,
    examples: [
      { file: "charts/line-charts", title: "LineChart" },
      { file: "charts/area-charts", title: "AreaChart" },
      {
        file: "charts/axis-types",
        title: "Axes by column type: date, timestamp, number, string",
      },
    ],
  },
  {
    slug: "bar",
    title: "Bar",
    icon: faChartColumn,
    examples: [
      { file: "charts/bar-charts", title: "BarChart" },
      { file: "charts/horizontal-bars", title: "BarChart, horizontal" },
    ],
  },
  {
    slug: "pie-and-gauge",
    title: "Pie and gauge",
    icon: faChartPie,
    examples: [
      { file: "charts/pie-charts", title: "PieChart" },
      { file: "charts/gauges", title: "Gauge" },
    ],
  },
  {
    slug: "panels",
    title: "Panels",
    icon: faTableCellsLarge,
    examples: [
      { file: "charts/chart-panels", title: "ChartPanel" },
      {
        file: "charts/chart-panel-states",
        title: "ChartPanel: loading, message",
      },
    ],
  },
  {
    slug: "data",
    title: "Data",
    icon: faDatabase,
    examples: [
      { file: "charts/chart-data", title: "ChartData, toChartData" },
      { file: "charts/chart-spec", title: "Chart, ChartSpec" },
      { file: "charts/series-limit", title: "MAX_SERIES" },
      {
        file: "charts/number-formats",
        title: "decimals, formatNumber, formatAxisNumber",
      },
      { file: "charts/chart-notes", title: "A note instead of a chart" },
    ],
  },
  {
    slug: "theme-and-custom",
    title: "Theme and custom",
    icon: faPalette,
    examples: [
      { file: "charts/chart-theme", title: "useChartTheme" },
      { file: "charts/echart", title: "EChart" },
    ],
  },
];

export const COMPONENT_LIBRARY: GalleryLibrary = {
  title: "Component library",
  preface: "Component gallery",
  categories: COMPONENT_CATEGORIES,
};

export const CHART_LIBRARY: GalleryLibrary = {
  title: "Chart library",
  preface: "Chart gallery",
  categories: CHART_CATEGORIES,
};

export const GALLERY_LIBRARIES = [COMPONENT_LIBRARY, CHART_LIBRARY];

export const findGalleryCategory = (
  library: GalleryLibrary,
  slug: string | undefined
) => library.categories.find((c) => c.slug === slug);
