export default function Card({ children, className = '', hover = false }) {
  return (
    <div
      className={`bg-white/90 backdrop-blur rounded-xl shadow-md border-2 border-slate-200 p-6 ${
        hover ? 'hover:shadow-lg hover:border-primary-400 transition-all' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
