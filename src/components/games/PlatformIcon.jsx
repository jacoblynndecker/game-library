import { platformIcons } from "../../utils/PlatformIcons";
import nintendoSwitch from "../../assets/Nintendo_Switch_logo.svg";

function PlatformIcon({ platform, darkMode, family, iconClassName }) {
  const iconColorClass =
    iconClassName ?? (darkMode ? "text-gray-200" : "text-neutral-700");

  // Nintendo uses a custom SVG asset.
  if (family === "nintendo") {
    return (
      <img
        src={nintendoSwitch}
        alt={platform.name}
        title={platform.name}
        className={iconColorClass}
        style={{
          width: 28,
          height: 28,
          objectFit: "contain",
          filter: darkMode ? "none" : "invert(0.75)",
        }}
      />
    );
  }

  // Other platforms use the shared icon mapping.
  const Icon = platformIcons[family];

  if (!Icon) return null;

  return (
    <Icon
      size={28}
      className={iconColorClass}
      title={platform.name}
      aria-label={platform.name}
    />
  );
}

export default PlatformIcon;
