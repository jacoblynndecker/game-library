import { platformIcons } from "../utils/PlatformIcons";

function PlatformIcon({ platform, darkMode, family, iconClassName }) {
    const Icon = platformIcons[family];

    if (!Icon) return null;

    return (
        <Icon
            size={28}
            className={
                iconClassName ??
                (darkMode ? "text-gray-200" : "text-neutral-700")
            }
            title={platform.name}
            aria-label={platform.name}
        />
    );
}

export default PlatformIcon;