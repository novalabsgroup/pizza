import { TAG_LABEL, type Tag } from "../../data/menu";
import { ChiliIcon, LeafIcon, StarIcon } from "../icons";

const ICON: Partial<Record<Tag, typeof LeafIcon>> = {
  signature: StarIcon,
  vegetarian: LeafIcon,
  vegan: LeafIcon,
  spicy: ChiliIcon,
};

export function Tags({ tags }: { tags: Tag[] }) {
  if (!tags.length) return null;
  return (
    <span className="tags">
      {tags.map((tag) => {
        const Icon = ICON[tag];
        return (
          <span key={tag} className={`tag tag--${tag}`}>
            {Icon && <Icon width={12} height={12} />}
            {TAG_LABEL[tag]}
          </span>
        );
      })}
    </span>
  );
}
