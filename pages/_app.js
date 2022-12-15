import '../styles/globals.css';

function MyApp({ Component, pageProps }) {
  return (
    <main className="bg-neutral-50 px-8">
      <Component {...pageProps} />
    </main>
  );
}

export default MyApp;
