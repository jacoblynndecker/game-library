import { Grid3X3, Grid2X2, Square } from "lucide-react";

const gridSizes = [
  { value: "small", label: "Small", Icon: Grid3X3 },
  { value: "medium", label: "Medium", Icon: Grid2X2 },
  { value: "large", label: "Large", Icon: Square },
];

function GridSizeSelector({ gridSize, onGridSizeChange }) {
  return (
    <div
      role="group"
      aria-label="Game grid size"
      className="grid grid-cols-3 gap-2"
    >
      {gridSizes.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => onGridSizeChange(value)}
          aria-label={`${label} grid`}
          aria-pressed={gridSize === value}
          className={`flex flex-col items-center gap-1 rounded-lg border py-2 transition ${
            gridSize === value
              ? "border-[var(--color-primary)] bg-brand-subtle text-brand"
              : "border-default text-secondary hover-bg-surface"
          }`}
        >
          <Icon size={17} />
          <span className="text-xs">{label}</span>
        </button>
      ))}
    </div>
  );
}

export default GridSizeSelector;