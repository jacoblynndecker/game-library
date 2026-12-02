import { platformIcons } from "../utils/PlatformIcons";
import nintendoSwitch from "../assets/Nintendo_Switch_logo.svg";

function PlatformIcon({ platform, darkMode, family, iconClassName }) {
  if (family === "nintendo") {
    return (
      <img
        src={nintendoSwitch}
        alt={platform.name}
        title={platform.name}
        className={
          iconClassName ?? (darkMode ? "text-gray-200" : "text-neutral-700")
        }
        style={{
          width: 28,
          height: 28,
          objectFit: "contain",
          filter: darkMode ? "none" : "invert(0.75)",
        }}
      />
    );
  }
  const Icon = platformIcons[family];

  if (!Icon) return null;

  return (
    <Icon
      size={28}
      className={
        iconClassName ?? (darkMode ? "text-gray-200" : "text-neutral-700")
      }
      title={platform.name}
      aria-label={platform.name}
    />
  );
}

export default PlatformIcon;
