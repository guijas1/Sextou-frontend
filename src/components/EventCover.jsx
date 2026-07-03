import { CATEGORIES } from "../data/categories";

export default function EventCover({ ev, tall }) {
  const c = CATEGORIES[ev.categoria];
  const { Icon } = c;
  return (
    <div className={`sx-cover ${tall ? "tall" : ""}`} style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
      <Icon className="sx-cover-icon" size={tall ? 88 : 52} strokeWidth={1.4} />
      <span className="sx-cover-grain" />
    </div>
  );
}
