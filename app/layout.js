import '../styles/globals.css'

export const metadata = {
  title: 'Gift Tracker',
  description: 'Keep track of Christmas gifts for the whole family',
  appleWebApp: { title: 'Gift Tracker', capable: true },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
