// App icon: white perforated-edge mark on a blue rounded square.
// At 20 px and below the two receipt lines blur, so the small version leaves them out.
export function Logo({ className, small = false }: { className?: string; small?: boolean }) {
  const lines = small ? "" : "M280 494H495V536H280ZM280 568H410V609H280Z";
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" rx="22" fill="#2C5F8F" />
      <path
        transform="translate(20 25) scale(0.0927) translate(-60 -290)"
        fill="#fff"
        fillRule="evenodd"
        d={`M60 290H707V437H535V827H518L455 777L386 827L318 777L255 827H237V437H60Z${lines}`}
      />
    </svg>
  );
}

