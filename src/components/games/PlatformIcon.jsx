import { platformIcons } from "../../utils/PlatformIcons";
import nintendoSwitch from "../../assets/Nintendo_Switch_logo.svg";

function PlatformIcon({ platform, family, iconClassName }) {
  const iconColorClass = iconClassName ?? "text-secondary";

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
          filter: "var(--platform-icon-filter)",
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
