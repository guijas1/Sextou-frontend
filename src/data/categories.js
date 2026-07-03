import {
  PartyPopper, Music, GraduationCap, Dumbbell, UtensilsCrossed, Mic2,
} from "lucide-react";

export const CATEGORIES = {
  festa:       { label: "Festa",        Icon: PartyPopper,     from: "#FF2E7E", to: "#FFB22C" },
  show:        { label: "Show",         Icon: Music,           from: "#7C3AED", to: "#FF2E7E" },
  workshop:    { label: "Workshop",     Icon: GraduationCap,   from: "#0EA5A4", to: "#3B82F6" },
  esporte:     { label: "Esporte",      Icon: Dumbbell,        from: "#22C55E", to: "#A3E635" },
  gastronomia: { label: "Gastronomia",  Icon: UtensilsCrossed, from: "#F97316", to: "#EF4444" },
  tech:        { label: "Tech & Talks", Icon: Mic2,            from: "#4F46E5", to: "#8B5CF6" },
};
