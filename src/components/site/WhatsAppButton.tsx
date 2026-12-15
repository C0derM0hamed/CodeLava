/** Floating WhatsApp chat button, pinned bottom corner (end side in RTL-aware fashion). */
export function WhatsAppButton({
  number,
  label,
  fallbackHref,
  message,
  replyBadge,
}: {
  number: string;
  label: string;
  fallbackHref: string;
  message?: string;
  replyBadge?: string;
}) {
  const digits = number.replace(/\D/g, "");
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  const href = digits ? `https://wa.me/${digits}${query}` : fallbackHref;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="wa-fab"
    >
      {replyBadge ? (
        <span aria-hidden="true" className="wa-fab__badge">
          <span className="wa-fab__badge-dot" />
          <span>{replyBadge}</span>
        </span>
      ) : null}
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" fill="currentColor">
        <path d="M16.04 3C9.4 3 4 8.38 4 15c0 2.12.56 4.18 1.62 6L4 29l8.2-2.15A12.05 12.05 0 0 0 16.04 27C22.66 27 28 21.62 28 15S22.66 3 16.04 3Zm0 21.9c-1.8 0-3.56-.48-5.1-1.4l-.37-.22-4.87 1.28 1.3-4.74-.24-.39A9.86 9.86 0 0 1 6.2 15c0-5.42 4.42-9.84 9.84-9.84 5.42 0 9.8 4.42 9.8 9.84 0 5.43-4.38 9.9-9.8 9.9Zm5.4-7.37c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.91-2.2-.24-.57-.49-.5-.67-.5h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.2 5.07 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
      </svg>
    </a>
  );
}
