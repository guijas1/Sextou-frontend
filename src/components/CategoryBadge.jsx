import { CATEGORIES } from "../data/categories";

export default function CategoryBadge({ cat }) {
  const c = CATEGORIES[cat];
  if (!c) return null;
  const { Icon } = c;
  return (
    <span className="sx-cat" style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
      <Icon size={13} strokeWidth={2.5} /> {c.label}
    </span>
  );
}
