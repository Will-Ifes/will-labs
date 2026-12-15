export function NavigationIcon({
  direction,
  arrow = false,
}: {
  direction: "left" | "right" | "down";
  arrow?: boolean;
}) {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={
          direction === "down"
            ? "m4 7 6 6 6-6"
            : direction === "left"
              ? arrow
                ? "M16 10H4m6 6-6-6 6-6"
                : "m12 4-6 6 6 6"
              : arrow
                ? "M4 10h12m-6-6 6 6-6 6"
                : "m8 4 6 6-6 6"
        }
      />
    </svg>
  );
}
