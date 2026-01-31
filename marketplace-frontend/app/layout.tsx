import "./globals.css";
import Nav from "./components/Nav";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br">
      <body>
        <Nav />
        <div className="container">{children}</div>
      </body>
    </html>
  );
}
