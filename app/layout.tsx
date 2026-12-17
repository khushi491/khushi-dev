import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import "./dimensions.css";
export const metadata = {
  title: "Khushi Parmar — AI Agent Engineer & Full-Stack Developer",
  description:
    "Six dimensions of a builder in the New York City Metropolitan Area. Explore payment systems, logistics agents and healthcare AI.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
          if(location.pathname==='/' && !location.hash && !sessionStorage.dice && !matchMedia('(prefers-reduced-motion: reduce)').matches){
            document.documentElement.dataset.opening='prepare'
            setTimeout(()=>{if(document.documentElement.dataset.opening==='prepare')delete document.documentElement.dataset.opening},10000)
          }
        }catch{}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
