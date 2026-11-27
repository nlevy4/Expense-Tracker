import React from "react";
import {
  LuUtensils,
  LuTrendingUp,
  LuTrendingDown,
  LuTrash2,
  LuPencil,
} from "react-icons/lu";

const TransactionInfoCard = ({
  icon,
  title,
  date,
  amount,
  type,
  note,
  category,
  breakdown,
  hideDeleteBtn,
  onDelete,
  onEdit
}) => {
  const getAmountStyles = () =>
    type === "income"
      ? "bg-emerald-500/10 text-emerald-400"
      : "bg-rose-500/10 text-rose-400";

  return (
    <div className="group relative flex items-center gap-4 mt-2 p-3 rounded-lg hover:bg-slate-800/60">
      <div className="w-12 h-12 flex items-center justify-center text-xl text-slate-200 bg-slate-800 rounded-full">
        {icon ? (
          <img src={icon} alt={title} className="w-6 h-6" />
        ) : (
          <LuUtensils />
        )}
      </div>

      <div className="flex-1 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-200 font-medium">{title}</p>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-xs text-slate-500">{date}</p>
            {category && (
              <span className="text-[10px] uppercase tracking-wide text-purple-300 bg-purple-500/10 border border-purple-500/20 rounded px-1.5 py-0.5">
                {category}
              </span>
            )}
            {breakdown?.length > 0 && (
              <span className="text-[10px] uppercase tracking-wide text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded px-1.5 py-0.5">
                Split
              </span>
            )}
          </div>
          {note && <p className="text-xs text-slate-400 mt-1 italic">{note}</p>}
          {breakdown?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {breakdown.map((item, i) => (
                <span
                  key={i}
                  className="text-[10px] text-slate-300 bg-slate-700/50 rounded px-1.5 py-0.5"
                >
                  {item.category}: ${Number(item.amount).toLocaleString()}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onEdit && (
            <button className="text-slate-500 hover:text-purple-300 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            onClick={onEdit}>
              <LuPencil size={16} />
            </button>
          )}

          {!hideDeleteBtn && (
            <button className="text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            onClick={onDelete}>
              <LuTrash2 size={18} />
            </button>
          )}

          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md ${getAmountStyles()}`}
          >
            <h6 className="text-xs font-medium">
              {type === "income" ? "+" : "-"} ${amount}
            </h6>
            {type === "income" ? <LuTrendingUp /> : <LuTrendingDown />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionInfoCard;
