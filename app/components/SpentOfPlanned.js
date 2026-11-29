import { formatMoney } from '../../lib/money'

// "$120.00" with a smaller "of $300.00 planned" when not everything is bought.
// Pass className for the main amount and subClassName for the planned line.
export default function SpentOfPlanned({
  spent,
  planned,
  className = '',
  subClassName = 'text-xs text-slate-500',
  inline = false,
}) {
  const showPlanned = Math.abs(planned - spent) > 0.005
  const Wrapper = inline ? 'span' : 'div'
  const Sub = inline ? 'span' : 'div'
  return (
    <Wrapper>
      <span className={className}>{formatMoney(spent)}</span>
      {showPlanned && (
        <Sub className={`${subClassName} ${inline ? 'ml-1' : ''}`}>
          of {formatMoney(planned)} planned
        </Sub>
      )}
    </Wrapper>
  )
}
