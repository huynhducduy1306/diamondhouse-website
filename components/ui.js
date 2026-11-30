// Ảnh responsive: tự chọn bản nhỏ trên điện thoại, bản lớn trên màn hình rộng.
export function Img({ name, alt = "", sizes = "100vw", className, eager, ...rest }) {
  return (
    <img
      src={`/images/v2/${name}.webp`}
      srcSet={`/images/v2/${name}-sm.webp 900w, /images/v2/${name}.webp 2200w`}
      sizes={sizes}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...rest}
    />
  );
}

const paths = {
  pool: (
    <>
      <path d="M3 17c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0" />
      <path d="M3 20.5c1.5 1.2 3 1.2 4.5 0s3-1.2 4.5 0 3 1.2 4.5 0 3-1.2 4.5 0" />
      <path d="M8 14V5.5a2 2 0 0 1 4 0M14 14V5.5a2 2 0 0 1 4 0M8 8h6M8 11.5h6" />
    </>
  ),
  dining: (
    <>
      <path d="M6 3v7a2 2 0 0 0 2 2v9M10 3v7a2 2 0 0 1-2 2M8 3v6" />
      <path d="M17 21V3c-2 1.5-3 4-3 7v3h3" />
    </>
  ),
  bike: (
    <>
      <circle cx="6" cy="16" r="3.5" />
      <circle cx="18" cy="16" r="3.5" />
      <path d="M6 16l4-7h5l3 7M10 9l3 7M9 6h3M15 9l-1-3h2.5" />
    </>
  ),
  wifi: (
    <>
      <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0" />
      <circle cx="12" cy="19.2" r=".8" fill="currentColor" />
    </>
  ),
  bell: (
    <>
      <path d="M4 18h16M5.5 18a6.5 6.5 0 0 1 13 0M12 11.5V9.5M10 9.5h4M3 21h18" />
    </>
  ),
  event: (
    <>
      <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />
    </>
  ),
  dome: (
    <>
      <path d="M3 19h18M4.5 19a7.5 7.5 0 0 1 15 0" />
      <path d="M12 11.5V19M7 13.5l5 5.5 5-5.5M6 16.5h12" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19C5 10 11 5 20 4c-1 9-6 15-15 15z" />
      <path d="M5 19l8-8" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  check: <path d="M4 12.5l5 5L20 6.5" />,
};

export function Icon({ name, size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
