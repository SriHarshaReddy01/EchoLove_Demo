import Image from "next/image";

interface UserAvatarProps {
  avatar?: string | null;
  displayName: string;
}

export const UserAvatar = ({ avatar, displayName }: UserAvatarProps) => {
  if (avatar) {
    return (
      <Image
        className="h-7 w-7 rounded-full object-cover"
        height={28}
        width={28}
        src={avatar}
        alt={displayName || "Avatar"}
      />
    );
  }

  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 text-xs dark:bg-neutral-700 dark:text-neutral-300">
      {displayName.charAt(0).toUpperCase()}
    </div>
  );
};
