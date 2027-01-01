// WHO IS IN THE FILM. Change this file first: the hero below is a neutral placeholder, grey on purpose. Make him, her or it yours.
//   garment: hoodie | cardigan | tee | track | jumper
//   hair:    locks (three loose pieces, the best one for a hero: the light on the head stays free) | helmet | bun | curly | pony | short | bob | spiky | cap
// Give the hero ONE strong colour nobody else wears. Never copy a character from an existing channel, film or game.
import { character } from "../puppet";
export const HERO = character({ name: "Hero", metres: 1.4, garment: "hoodie", color: "#A9DC1E", trim: "#FFF8E6", badge: "plug", hair: "locks", hairColor: "#6B3A22", hairLight: "#A5653C", legs: "#34486E", sole: "#6F7890" });
/** the witnesses: they react so that the hero does not have to */
export const FRIEND = character({ name: "Friend", metres: 1.34, heads: 2.65, garment: "jumper", color: "#E4573D", stripe: "#FFE1A8", hair: "bob", hairColor: "#2E2A44", legs: "#7A4A66", sole: "#FFFFFF" });
export const CLASSMATE = character({ name: "Classmate", metres: 1.46, heads: 2.75, garment: "tee", color: "#F2B32C", stripe: "#FFF3C4", hair: "short", hairColor: "#B8542E", legs: "#4C5C9E", sole: "#E5552E", backpack: "#C9485B" });
export const GROWN_UP = character({ name: "Grown-up", heads: 3.43, metres: 1.78, garment: "cardigan", color: "#5B7FB8", under: "#FFF1D2", trim: "#F6DFA8", hair: "bun", hairColor: "#5C3A2E", legs: "#5A4A5E", sole: "#4A3040", shoe: "#A8653A", glasses: true });
export const MUM = character({ name: "Mum", heads: 3.35, metres: 1.68, garment: "cardigan", color: "#E0567A", under: "#FFF1D2", trim: "#FFD9C2", hair: "bun", hairColor: "#2E2433", legs: "#5A3E6E", sole: "#4A3040", shoe: "#B8493A" });
export const UNCLE = character({ name: "Uncle", heads: 3.3, metres: 1.72, garment: "track", color: "#2F7FD0", stripe: "#FFFFFF", hair: "short", hairColor: "#3A2E2A", legs: "#2E4A7A", sole: "#FFFFFF", glasses: true });
export const KID = character({ name: "Kid", heads: 2.5, metres: 1.1, garment: "tee", color: "#8A5FD6", stripe: "#E9DDFF", hair: "spiky", hairColor: "#2A2230", legs: "#3F6E5A", sole: "#FFD24A" });
export const PRINCIPAL = character({ name: "Principal", heads: 3.4, metres: 1.8, garment: "jumper", color: "#8B5E3C", stripe: "#F2D7A6", hair: "helmet", hairColor: "#9A97A6", legs: "#3D3B55", sole: "#2E2A3E", glasses: true });
export const NEWSMAN = character({ name: "Newsman", heads: 3.3, metres: 1.74, garment: "tee", color: "#28A6A0", stripe: "#D8FFF8", hair: "cap", hairColor: "#C8452E", legs: "#54465E", sole: "#FFFFFF" });
