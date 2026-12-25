/** Skala spacing 4/8pt + token layout wrapper. */
export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
  xxl: "48px",
  xxxl: "64px",
} as const;
export const layout = {
  /** Gutter halaman: mobile / tablet / desktop. */
  gutterMobile: "12px",
  gutterTablet: "16px",
  gutterDesktop: "24px",
  /** Lebar maksimum per jenis halaman. */
  contentWide: "100%",
  contentForm: "640px",
  contentText: "760px",
  /** Jarak vertikal antar section. */
  sectionGap: "40px",
  sectionGapMobile: "32px",
} as const;
export const radius = { sm: "8px", md: "12px", lg: "16px", pill: "999px" } as const;
