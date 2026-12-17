import "./globals.css";
export const metadata = {
  title: "FLUX AutoUpgrade AI",
  description: "Dealership trade-in and upgrade portal",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
