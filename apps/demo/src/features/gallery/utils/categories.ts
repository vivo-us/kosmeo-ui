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

interface GalleryFile {
  /** A module in components/examples, without `.tsx`. */
  file: string;
  title: string;
}

export interface GalleryExample extends GalleryFile {
  /** Design guidelines shown under the example. The READMEs have the full list. */
  dosAndDonts?: GalleryFile[];
}

export interface GalleryCategory {
  slug: string;
  title: string;
  icon: IconDefinition;
  examples: GalleryExample[];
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
      { file: "settings-groups", title: "SettingsGroup" },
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
      {
        file: "forms",
        title: "Form, FormGrid, FormActions, FormError",
        dosAndDonts: [
          {
            file: "guidelines/required-fields",
            title: "Mark required fields, and only those",
          },
          { file: "guidelines/no-reset", title: "Leave out the Reset button" },
        ],
      },
      { file: "detail-fields", title: "DetailField" },
      { file: "info-rows", title: "InfoRow" },
    ],
  },
  {
    slug: "inputs",
    title: "Inputs",
    icon: faKeyboard,
    examples: [
      {
        file: "text-inputs",
        title: "Input, TextArea",
        dosAndDonts: [
          {
            file: "guidelines/field-labels",
            title: "Give every field a label",
          },
        ],
      },
      {
        file: "selects",
        title: "Select, MultiSelect, SearchSelect, LanguageSelect",
      },
      {
        file: "choices",
        title: "Checkbox, CheckboxGroup, RadioGroup, Switch",
        dosAndDonts: [
          {
            file: "guidelines/few-options",
            title: "Show a few options at once",
          },
        ],
      },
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
    examples: [
      {
        file: "buttons",
        title: "Button, IconButton, Dropdown",
        dosAndDonts: [
          {
            file: "guidelines/primary-button-last",
            title: "Put the primary button last",
          },
          {
            file: "guidelines/one-primary-button",
            title: "Use one primary button per view",
          },
          {
            file: "guidelines/button-labels",
            title: "Label a button with what it does",
          },
        ],
      },
    ],
  },
  {
    slug: "overlays",
    title: "Overlays",
    icon: faWindowRestore,
    examples: [
      {
        file: "modals",
        title: "Modal, ConfirmationModal",
        dosAndDonts: [
          {
            file: "guidelines/forms-in-modals",
            title: "Don't let a stray click close a form",
          },
          {
            file: "guidelines/failed-saves",
            title: "Keep the modal open until the save succeeds",
          },
          {
            file: "guidelines/multi-step-flows",
            title: "Give a multi-step flow a page, not a modal",
          },
          {
            file: "guidelines/confirmations",
            title: "Say what a confirmation will do",
          },
        ],
      },
      { file: "portal", title: "Portal" },
    ],
  },
  {
    slug: "feedback",
    title: "Feedback",
    icon: faBell,
    examples: [
      {
        file: "alerts",
        title: "Alert",
        dosAndDonts: [
          {
            file: "guidelines/message-colours",
            title: "Keep red for problems",
          },
        ],
      },
      { file: "badges", title: "Badge" },
      {
        file: "loading-states",
        title: "Spinner, LoadingOverlay, EmptyState",
        dosAndDonts: [
          { file: "guidelines/empty-states", title: "Explain an empty page" },
        ],
      },
      {
        file: "skeletons",
        title: "Skeleton",
        dosAndDonts: [
          {
            file: "guidelines/loading-placeholders",
            title: "Load in the shape of the content",
          },
        ],
      },
      {
        file: "toasts",
        title: "Toaster",
        dosAndDonts: [
          {
            file: "guidelines/toast-position",
            title: "Keep toasts in one place",
          },
        ],
      },
      { file: "progress-bars", title: "ProgressBar" },
    ],
  },
  {
    slug: "data-display",
    title: "Data display",
    icon: faTable,
    examples: [
      {
        file: "tables",
        title: "Table, DataTable, RowActions",
        dosAndDonts: [
          { file: "guidelines/table-rows", title: "Keep table rows quiet" },
        ],
      },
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
        dosAndDonts: [
          {
            file: "charts/guidelines/date-columns",
            title: "Type dates as dates, and leave gaps as gaps",
          },
        ],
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
      {
        file: "charts/pie-charts",
        title: "PieChart",
        dosAndDonts: [
          {
            file: "charts/guidelines/pie-slices",
            title: "Keep a pie to a few slices",
          },
        ],
      },
      { file: "charts/gauges", title: "Gauge" },
    ],
  },
  {
    slug: "panels",
    title: "Panels",
    icon: faTableCellsLarge,
    examples: [
      {
        file: "charts/chart-panels",
        title: "ChartPanel",
        dosAndDonts: [
          {
            file: "charts/guidelines/titles-and-units",
            title: "Title a chart in plain words",
          },
          { file: "charts/guidelines/chart-names", title: "Name every chart" },
        ],
      },
      {
        file: "charts/chart-panel-states",
        title: "ChartPanel: loading, message",
        dosAndDonts: [
          {
            file: "charts/guidelines/reloading",
            title: "Keep the chart while it reloads",
          },
          {
            file: "charts/guidelines/nothing-to-draw",
            title: "Say why there is no chart",
          },
        ],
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
      {
        file: "charts/chart-theme",
        title: "useChartTheme",
        dosAndDonts: [
          {
            file: "charts/guidelines/series-colours",
            title: "Keep a series the same colour",
          },
        ],
      },
      {
        file: "charts/echart",
        title: "EChart",
        dosAndDonts: [
          {
            file: "charts/guidelines/theme-colours",
            title: "Take colours from the theme",
          },
        ],
      },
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
