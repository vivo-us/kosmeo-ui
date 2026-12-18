import { Badge } from "@kosmeo-ui/react";

export const LibraryVersions = () => (
  <ul className="demo-library-versions">
    {__LIBRARY_PACKAGES__.map(({ name, version, unreleased }) => (
      <li key={name}>
        <a
          href={`https://www.npmjs.com/package/${name}`}
          target="_blank"
          rel="noreferrer"
        >
          {name} {version}
        </a>
        {unreleased && (
          <Badge size="sm" variant="warning">
            + unreleased changes
          </Badge>
        )}
      </li>
    ))}
  </ul>
);
