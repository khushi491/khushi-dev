import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
export const metadata = {
  title: "Khushi Parmar — AI Agent Engineer & Full-Stack Developer",
  description:
    "Six dimensions of a builder in the New York City Metropolitan Area. Explore payment systems, logistics agents and healthcare AI.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
