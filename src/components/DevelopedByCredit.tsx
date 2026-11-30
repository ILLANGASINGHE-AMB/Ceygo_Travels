export function DevelopedByCredit({
  className = "",
  dark = false,
}: {
  className?: string;
  dark?: boolean;
}) {
  return (
    <p
      className={`text-sm ${
        dark ? "text-[#9fb0b7]" : "text-neutral-500"
      } ${className}`}
    >
      Developed by{" "}
      <a
        href="https://www.kailabs.lk"
        target="_blank"
        rel="noopener noreferrer"
        className={`font-semibold hover:underline ${
          dark ? "text-[#8db3ff]" : "text-[#2F6FDE]"
        }`}
      >
        KAI Labs
      </a>
    </p>
  );
}
