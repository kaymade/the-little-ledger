type CategoryIconProps = {
  category: string;
  size?: number;
};

export function CategoryIcon({ category, size = 28 }: CategoryIconProps) {
  return (
    <img
      src={`/category-icons/${category}.svg`}
      alt=""
      width={size}
      height={size}
      className="category-icon"
    />
  );
}
