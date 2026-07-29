import { formatCurrency } from "../../utils/formatCurrency";

function PriceFormat({ amount, oldAmount, className = "" }) {
  return (
    <div className={`flex items-baseline gap-2 ${className}`}>
      <strong className="text-xl font-black text-brand">{formatCurrency(amount)}</strong>
      {oldAmount ? <span className="text-sm text-stone-400 line-through">{formatCurrency(oldAmount)}</span> : null}
    </div>
  );
}

export default PriceFormat;
