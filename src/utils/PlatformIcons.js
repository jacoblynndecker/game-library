
import { FaPlaystation, FaXbox, FaDesktop, FaMobileAlt } from "react-icons/fa";
import { Gamepad2 } from "lucide-react";

// Maps IGDB platform IDs to platform families.
export const platformFamilies = {
  // PlayStation
  7: "playstation",
  8: "playstation",
  9: "playstation",
  38: "playstation",
  46: "playstation",
  48: "playstation",
  165: "playstation",
  167: "playstation",
  390: "playstation",

  // Xbox
  11: "xbox",
  12: "xbox",
  49: "xbox",
  169: "xbox",

  // PC and desktop platforms
  3: "pc",
  6: "pc",
  13: "pc",
  14: "pc",
  16: "pc",
  63: "pc",
  118: "pc",
  149: "pc",

  // Mobile and Apple
  34: "mobile",
  39: "mobile",
  74: "mobile",
  405: "mobile",

  // Nintendo
  4: "nintendo",
  5: "nintendo",
  18: "nintendo",
  19: "nintendo",
  20: "nintendo",
  21: "nintendo",
  22: "nintendo",
  24: "nintendo",
  33: "nintendo",
  37: "nintendo",
  41: "nintendo",
  51: "nintendo",
  58: "nintendo",
  99: "nintendo",
  130: "nintendo",
  137: "nintendo",
  159: "nintendo",
  306: "nintendo",
  416: "nintendo",
  508: "nintendo",

  // Arcade
  52: "arcade",
};

// One icon per platform family.
export const platformIcons = {
  playstation: FaPlaystation,
  xbox: FaXbox,
  pc: FaDesktop,
  mobile: FaMobileAlt,
  arcade: Gamepad2, 
};
