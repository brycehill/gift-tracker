import '../styles/globals.css';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main className="bg-neutral-50 px-8 h-screen">{children}</main>
      </body>
    </html>
  );
}
