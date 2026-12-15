/**
 * Small, dependency-free icon set (stroke icons inherit currentColor).
 * Brand icons are filled paths and keep their own viewBox proportions.
 */

function Stroke({ children, className = "h-4 w-4", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export function ArrowRight({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </Stroke>
  );
}

export function ArrowUpRight({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </Stroke>
  );
}

export function ChevronLeft({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="m14 6-6 6 6 6" />
    </Stroke>
  );
}

export function ChevronRight({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="m10 6 6 6-6 6" />
    </Stroke>
  );
}

export function Menu({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h10" />
    </Stroke>
  );
}

export function Close({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </Stroke>
  );
}

export function MapPin({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </Stroke>
  );
}

export function Phone({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="M5 4h3l1.5 4L7.5 9.5a11 11 0 0 0 7 7L16 14.5l4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3 6.2 2 2 0 0 1 5 4Z" />
    </Stroke>
  );
}

export function Mail({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </Stroke>
  );
}

export function Clock({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Stroke>
  );
}

export function Seal({ className, ...props }) {
  return (
    <Stroke className={className} {...props}>
      <path d="m12 3 2.3 1.6 2.8-.2 1 2.6 2.4 1.5-.6 2.7.6 2.7-2.4 1.5-1 2.6-2.8-.2L12 21l-2.3-1.6-2.8.2-1-2.6L3.5 15.5l.6-2.7-.6-2.7 2.4-1.5 1-2.6 2.8.2Z" />
      <path d="m8.8 12.2 2.1 2.1 4.3-4.4" />
    </Stroke>
  );
}

export function WhatsApp({ className = "h-5 w-5", ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className} {...props}>
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.35-1.4a9.86 9.86 0 0 0 4.69 1.19h.01c5.43 0 9.84-4.4 9.84-9.84 0-2.63-1.02-5.1-2.88-6.96A9.78 9.78 0 0 0 12.04 2Zm0 18.02a8.2 8.2 0 0 1-4.17-1.14l-.3-.18-3.1.81.83-3.03-.2-.31a8.17 8.17 0 0 1-1.25-4.33c0-4.52 3.68-8.19 8.2-8.19 2.19 0 4.24.85 5.79 2.4a8.14 8.14 0 0 1 2.4 5.8c0 4.52-3.68 8.17-8.2 8.17Zm4.5-6.12c-.25-.13-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.65.8-.8.97-.14.16-.29.18-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.1-.51.12-.11.25-.29.37-.43.13-.15.17-.25.25-.41.09-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.12.16 1.77 2.7 4.28 3.79.6.26 1.06.41 1.43.53.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.19.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.3Z" />
    </svg>
  );
}

export function Instagram({ className = "h-5 w-5", ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false" className={className} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Facebook({ className = "h-5 w-5", ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className} {...props}>
      <path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.87.24-1.46 1.5-1.46h1.6V4.35c-.28-.04-1.24-.12-2.36-.12-2.33 0-3.94 1.42-3.94 4.04v2.13H7.7v3h2.6V21h3.2Z" />
    </svg>
  );
}
