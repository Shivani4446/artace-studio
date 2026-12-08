type Props = {
  name: string;
  src?: string | null;
  /** Rendered size in pixels (square). */
  size: number;
  className?: string;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

/** An author's photo, or their initials when WordPress has no photo for them. */
const AuthorAvatar = ({ name, src, size, className = "" }: Props) =>
  src ? (
    // Avatars come from arbitrary hosts (WordPress uploads, Gravatar), so a
    // plain img rather than next/image with a remotePatterns allow-list.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
      className={`shrink-0 rounded-full bg-[#e4ddd2] object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#e4ddd2] font-medium text-[#5b544a] ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {initialsOf(name)}
    </span>
  );

export default AuthorAvatar;
