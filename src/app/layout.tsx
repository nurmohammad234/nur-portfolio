import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Nur Mohammad Miah, Graphic Designer", template: "%s | Nur Mohammad Miah" },
  description: "Portfolio of Nur Mohammad Miah, graphic designer and 3D modeling specialist.",
};

const themeScript = `(function(){var s;try{s=localStorage.getItem("theme")}catch(e){}
document.documentElement.classList.toggle("dark",s?s==="dark":matchMedia("(prefers-color-scheme: dark)").matches)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
