export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading CeyGo Travels"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        backgroundColor: "#F7F6F2",
      }}
      className="fixed inset-0 z-[90] bg-[#F7F6F2]"
    />
  );
}
