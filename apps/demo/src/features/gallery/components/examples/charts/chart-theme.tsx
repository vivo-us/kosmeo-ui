import { ColorSwatch, Row } from "@kosmeo-ui/react";
import { useChartTheme } from "@kosmeo-ui/charts";

// The theme's chart tokens, read again when the sidebar's dark mode switch
// flips `data-theme`: try it.
export const ChartTheme = () => {
  const theme = useChartTheme();

  return (
    <>
      <p className="demo-example-label">palette: --k-chart-color-1 to -9</p>
      <Row wrap align="center">
        {theme.palette.map((color, i) => (
          <ColorSwatch
            key={i}
            color={color}
            size="lg"
            title={`--k-chart-color-${i + 1}: ${color}`}
          />
        ))}
      </Row>
      <p className="demo-example-label">
        text, textSecondary, border, background
      </p>
      <Row wrap align="center">
        <ColorSwatch color={theme.text} title={`text: ${theme.text}`} />
        <ColorSwatch
          color={theme.textSecondary}
          title={`textSecondary: ${theme.textSecondary}`}
        />
        <ColorSwatch color={theme.border} title={`border: ${theme.border}`} />
        <ColorSwatch
          color={theme.background}
          title={`background: ${theme.background}`}
        />
      </Row>
    </>
  );
};
