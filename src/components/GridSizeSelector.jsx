import { LayoutGrid, Grid2X2, Grid3X3 } from "lucide-react";

const gridSizes = [
  { value: "small", label: "Small", icon: Grid3X3 },
  { value: "medium", label: "Medium", icon: Grid2X2 },
  { value: "large", label: "Large", icon: LayoutGrid },
];

function GridSizeSelector({ gridSize, onGridSizeChange, darkMode }) {
  return (
    <div
      role="group"
      aria-label="Game grid size"
      className={`grid w-full grid-cols-3 gap-1 rounded-lg border p-1 ${
        darkMode ? "border-[#34363b] bg-[#1e1f22]" : "border-gray-200 bg-white"
      }`}
    >
      {gridSizes.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => onGridSizeChange(value)}
          title={`${label} grid`}
          aria-label={`${label} grid`}
          aria-pressed={gridSize === value}
          className={`flex w-full items-center justify-center rounded-md p-2 transition-colors ${
            gridSize === value
              ? "bg-violet-600 text-white"
              : darkMode
                ? "text-gray-400 hover:bg-[#34363b] hover:text-white"
                : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
          }`}
        >
          <Icon size={18} />
        </button>
      ))}
    </div>
  );
}

export default GridSizeSelector;
