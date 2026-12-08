function SwiftParcelLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#1CBC73" />
      <path
        d="M20 8.5L30.5 14.2V25.8L20 31.5L9.5 25.8V14.2L20 8.5Z"
        fill="#0B2418"
        fillOpacity="0.16"
        stroke="#0B2418"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M20 20V31.5M20 20L30.5 14.2M20 20L9.5 14.2"
        stroke="#0B2418"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.8 11.4L25.2 17.1"
        stroke="#F7F7F2"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="29.5" cy="10.5" r="3" fill="#D5A34A" />
    </svg>
  );
}

export default SwiftParcelLogo;
