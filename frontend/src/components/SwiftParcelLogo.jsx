function SwiftParcelLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="#BC1C68" />
      <path
        d="M18 8.5L26 13V23L18 27.5L10 23V13L18 8.5Z"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M18 18V27.5M18 18L26 13M18 18L10 13"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default SwiftParcelLogo;
