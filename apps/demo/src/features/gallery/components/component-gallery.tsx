import { GALLERY_LIBRARIES, type GalleryCategory } from "../utils/categories";
import type { ComponentType } from "react";
import { CodeBlock } from "./code-block";
import {
  BorderedSection,
  Col,
  SectionHeader,
  Switch,
  useLocalStorage,
} from "@kosmeo-ui/react";

// Each example is rendered and also imported as raw text, so the code shown is
// exactly the code running above it.
const modules = import.meta.glob<Record<string, ComponentType>>(
  "./examples/**/*.tsx",
  { eager: true }
);
const sources = import.meta.glob<string>("./examples/**/*.tsx", {
  eager: true,
  query: "?raw",
  import: "default",
});

if (import.meta.env.DEV) {
  const listed = new Set(
    GALLERY_LIBRARIES.flatMap((l) => l.categories).flatMap((c) =>
      c.examples
        .flatMap((e) => [e, ...(e.dosAndDonts ?? [])])
        .map((e) => `./examples/${e.file}.tsx`)
    )
  );
  for (const path of Object.keys(modules)) {
    if (!listed.has(path)) console.warn(`Gallery example not listed: ${path}`);
  }
}

export const ComponentGallery = ({
  category,
}: {
  category: GalleryCategory;
}) => {
  const [stored, setStored] = useLocalStorage<string[]>(
    "demo-gallery-code-open",
    []
  );
  const open = stored ?? [];

  const toggle = (file: string, show: boolean) =>
    setStored(show ? [...open, file] : open.filter((f) => f !== file));

  const codeSwitch = (file: string) => (
    <Switch
      size="sm"
      label="Show code"
      checked={open.includes(file)}
      onChange={(e) => toggle(file, e.target.checked)}
    />
  );

  const example = (file: string) => {
    const path = `./examples/${file}.tsx`;
    const [Example] = Object.values(modules[path]);

    return (
      <>
        <Example />
        {open.includes(file) && (
          <CodeBlock code={sources[path]} fileName={`${file}.tsx`} />
        )}
      </>
    );
  };

  return category.examples.map(({ file, title, dosAndDonts = [] }) => (
    <BorderedSection
      key={file}
      title={title}
      as="h2"
      actions={codeSwitch(file)}
    >
      {/* BorderedSection's stack layout has no gap between children. */}
      <Col size="md">
        {example(file)}
        {dosAndDonts.map((guideline) => (
          <Col key={guideline.file} size="md" divider="solid-top">
            <SectionHeader
              dense
              title={guideline.title}
              actions={codeSwitch(guideline.file)}
            />
            {example(guideline.file)}
          </Col>
        ))}
      </Col>
    </BorderedSection>
  ));
};
