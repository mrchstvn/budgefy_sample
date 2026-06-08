/** @type {import('tailwindcss').Config} */
module.exports = {
  // Tell Tailwind to scan these files for class names to include in the final CSS
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Custom colors based on Budgefy's dark green brand
      colors: {
        brand: {
          50:  "#e6f0ee",
          100: "#b3d0cb",
          200: "#80b0a7",
          300: "#4d9084",
          400: "#267a6e",
          500: "#1a6358",
          600: "#155248",
          700: "#0f3e37",
          800: "#0a2b25",
          900: "#051714",
        },
      },
    },
  },
  plugins: [],
};
