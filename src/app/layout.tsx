import type { Metadata } from "next";
import Background from "@/components/Background";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Frontend projects", template: "%s | Frontend projects" },
  description: "Personal projects by Gayathri Kaki, built with React, Next.js and TypeScript.",
};

// Dark is the default. Applies a saved theme before the first paint, so the page doesn't flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Background />
        {children}
      </body>
    </html>
  );
}
