// Configuration Tailwind (doit être chargé APRÈS le script cdn.tailwindcss.com)
tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#0d1c32",
        "secondary-container": "#fe6b00",
        "secondary": "#e55a00",
        "tertiary": "#009668",
        "tertiary-fixed": "#4edea3",
        "background": "#f8fafc",
        "surface": "#ffffff",
        "surface-dim": "#f1f5f9",
        "surface-container-low": "#f8fafc",
        "on-surface": "#0f172a",
        "on-surface-variant": "#475569",
        "border-subtle": "#e2e8f0"
      },
      fontFamily: {
        sans: ['"Inter"', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'sans-serif']
      }
    }
  }
};