export function DevelopedByCredit({
  className = "",
  dark = false,
  editorial = false,
}: {
  className?: string;
  dark?: boolean;
  editorial?: boolean;
}) {
  if (editorial) {
    return (
      <p className={`text-[12.5px] text-[#F7F6F2]/75 ${className}`}>
        Developed by{" "}
        <a
          href="https://www.kailabs.lk"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#F7F6F2] underline-offset-4 transition-opacity hover:underline hover:opacity-100"
        >
          KAI Labs
        </a>
      </p>
    );
  }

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
