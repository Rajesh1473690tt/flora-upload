import "./globals.css";
export const metadata = { title: "FLORA UPLOAD", description: "Upload images and videos, get links." };
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#04050d" };
export default function RootLayout({ children }) {
  return (<html lang="en"><body>{children}</body></html>);
}
