import { FaPlaystation, FaXbox, FaDesktop, FaMobileAlt } from "react-icons/fa";

// Maps IGDB platform IDs to platform families
export const platformFamilies = {
  // PlayStation
  8: "playstation",
  9: "playstation",
  48: "playstation",
  167: "playstation",

  // Xbox
  11: "xbox",
  12: "xbox",
  49: "xbox",
  169: "xbox",

  // PC
  6: "pc",
  3: "pc",

  // Mobile and Apple
  34: "mobile",
  74: "mobile",
  14: "mobile",
  39: "mobile",

  // Nintendo
  41: "nintendo",
  130: "nintendo",
  508: "nintendo",
};

// One icon per platform family
export const platformIcons = {
  playstation: FaPlaystation,
  xbox: FaXbox,
  pc: FaDesktop,
  mobile: FaMobileAlt,
};