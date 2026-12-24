import { contactIcons } from "./contact-icons";

export function ContactSymbol({ icon }: { icon: keyof typeof contactIcons }) {
  const artwork = contactIcons[icon];
  return (
    <span
      className={`contact-icon contact-icon-${icon}`}
      aria-hidden="true"
    >
      {icon === "envelope" ? (
        <svg width="34" height="34" viewBox="0 -6 44 44" focusable="false">
          <g className="gmail-envelope">
            <path className="mail-flap" fill="#ea4335" d="M10 15V3l12 9 12-9v12l-12 9Z"/>
            <g className="mail-letter">
              <rect x="9" y="0" width="26" height="24" rx="2" fill="#fff" stroke="#a6b8d3" strokeWidth="1.5"/>
              <path d="M14 6h16m-16 5h11" stroke="#4285f4" strokeWidth="2" strokeLinecap="round"/>
              <path d="M9 13 22 22 35 13V32H9Z" fill="#dce8fa"/>
            </g>
            <path fill="#4285f4" d="M3 32h7V15L0 7.5V29a3 3 0 0 0 3 3Z"/>
            <path fill="#34a853" d="M34 32h7a3 3 0 0 0 3-3V7.5L34 15Z"/>
            <path fill="#fbbc04" d="M34 3v12l10-7.5v-3a4.5 4.5 0 0 0-7.2-3.6Z"/>
            <path fill="#c5221f" d="M0 4.5v3L10 15V3L7.2 0.9A4.5 4.5 0 0 0 0 4.5Z"/>
          </g>
        </svg>
      ) : icon === "instagram" ? (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.6"/>
          <circle className="camera-lens" cx="12" cy="12" r="4.6"/>
          <path className="camera-wink" d="M8 12q4 4 8 0" strokeLinecap="round"/>
          <circle cx="17.6" cy="6.5" r="1.25" fill="white" stroke="none"/>
        </svg>
      ) : (
        <svg width="20" height="20" viewBox={artwork.viewBox}
          fill="currentColor" focusable="false">
          <path d={artwork.path} />
        </svg>
      )}
    </span>
  );
}
