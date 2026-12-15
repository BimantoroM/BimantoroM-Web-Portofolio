import type { Metadata, Viewport } from "next";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import Background from "@/components/Background";
import GlowTracker from "@/components/GlowTracker";
import "./globals.css";

export const metadata: Metadata = {
  title: "I Made Bimantoro Mastra | Data Scientist",
  description:
    "Portfolio of I Made Bimantoro Mastra, data scientist. Machine learning, NLP, computer vision, retrieval and recommender systems.",
};

export const viewport: Viewport = {
  themeColor: "#0d1215",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Background />
        <GlowTracker />
        {children}
      </body>
    </html>
  );
}
