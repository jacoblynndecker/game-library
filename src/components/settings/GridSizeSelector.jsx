import { Grid3X3, Grid2X2, Square } from "lucide-react";

const gridSizes = [
  { value: "small", label: "Small", Icon: Grid3X3 },
  { value: "medium", label: "Medium", Icon: Grid2X2 },
  { value: "large", label: "Large", Icon: Square },
];

function GridSizeSelector({ gridSize, onGridSizeChange, darkMode }) {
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
              ? "border-violet-500 bg-violet-500/10 text-violet-500"
              : darkMode
                ? "border-[#34363b] text-gray-400 hover:bg-[#292a2e]"
                : "border-gray-200 text-gray-500 hover:bg-gray-100"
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
