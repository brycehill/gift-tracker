export default function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  const variants = {
    primary:
      'bg-primary-600 hover:bg-primary-700 text-white shadow-md hover:shadow-lg',
    secondary: 'bg-slate-200 hover:bg-slate-300 text-slate-700',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg',
    ghost:
      'bg-transparent hover:bg-slate-100 text-slate-700 border-2 border-slate-200',
  }

  return (
    <button
      className={`px-4 py-2 rounded-lg font-semibold transition-all ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
