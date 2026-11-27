const { readAll } = require("../utils/jsonStore");

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// Month labels are "MMM YYYY" (the same format the month-filter dropdowns
// use elsewhere), bucketed by UTC year/month since dates are stored as UTC
// midnight — using local time here would shift entries into the wrong
// month in negative-UTC-offset timezones (the same bug fixed in the
// frontend's MonthFilterBar).
const monthLabelOf = (dateStr) => {
  const d = new Date(dateStr);
  return `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

const parseMonthLabel = (label) => {
  const [abbr, yearStr] = label.split(" ");
  return { monthIndex: MONTH_NAMES.indexOf(abbr), year: Number(yearStr) };
};

const previousMonthLabel = (label) => {
  const { monthIndex, year } = parseMonthLabel(label);
  const d = new Date(Date.UTC(year, monthIndex - 1, 1));
  return `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

const total = (txns) => txns.reduce((sum, t) => sum + Number(t.amount), 0);

// Flattens split expenses into their sub-categories so category totals
// stay accurate instead of lumping a whole split entry under one label.
const sumByCategory = (txns) => {
  const map = {};
  txns.forEach((txn) => {
    if (Array.isArray(txn.splitItems) && txn.splitItems.length > 0) {
      txn.splitItems.forEach((item) => {
        const category = item.category || "Uncategorized";
        map[category] = (map[category] || 0) + Number(item.amount);
      });
      return;
    }
    const category = txn.category || "Uncategorized";
    map[category] = (map[category] || 0) + Number(txn.amount);
  });

  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
};

const buildSuggestions = ({
  totalIncome,
  totalExpense,
  prevTotalIncome,
  prevTotalExpense,
  expenseByCategory,
  prevExpenseByCategory,
}) => {
  const suggestions = [];

  if (totalIncome === 0 && totalExpense === 0) {
    return ["No income or expenses logged for this month yet."];
  }

  const net = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (net / totalIncome) * 100 : null;

  if (savingsRate === null) {
    suggestions.push(
      `You logged $${totalExpense.toLocaleString()} in expenses with no income this month.`
    );
  } else if (savingsRate < 0) {
    suggestions.push(
      `You spent $${Math.abs(net).toLocaleString()} more than you brought in this month.`
    );
  } else if (savingsRate < 10) {
    suggestions.push(
      `You saved ${savingsRate.toFixed(0)}% of your income this month. Aiming for 20%+ gives you more cushion.`
    );
  } else {
    suggestions.push(
      `You saved ${savingsRate.toFixed(0)}% of your income this month — nice work.`
    );
  }

  if (expenseByCategory.length > 0 && totalExpense > 0) {
    const top = expenseByCategory[0];
    const share = (top.amount / totalExpense) * 100;
    suggestions.push(
      `Your biggest expense category was ${top.category} at $${top.amount.toLocaleString()} (${share.toFixed(0)}% of spending).`
    );
  }

  if (prevExpenseByCategory.length > 0) {
    const prevMap = {};
    prevExpenseByCategory.forEach((c) => {
      prevMap[c.category] = c.amount;
    });

    let biggestJump = null;
    expenseByCategory.forEach((c) => {
      const prevAmount = prevMap[c.category] || 0;
      const diff = c.amount - prevAmount;
      if (diff > 0 && (!biggestJump || diff > biggestJump.diff)) {
        biggestJump = { category: c.category, diff, prevAmount };
      }
    });

    if (biggestJump) {
      if (biggestJump.prevAmount > 0) {
        const pct = (biggestJump.diff / biggestJump.prevAmount) * 100;
        suggestions.push(
          `${biggestJump.category} spending jumped ${pct.toFixed(0)}% ($${biggestJump.diff.toLocaleString()}) from last month.`
        );
      } else {
        suggestions.push(
          `You spent $${biggestJump.diff.toLocaleString()} on ${biggestJump.category} this month, which wasn't a category last month.`
        );
      }
    }
  }

  if (prevTotalExpense > 0) {
    const pct = ((totalExpense - prevTotalExpense) / prevTotalExpense) * 100;
    if (pct > 5) {
      suggestions.push(`Total spending is up ${pct.toFixed(0)}% from last month.`);
    } else if (pct < -5) {
      suggestions.push(`Total spending is down ${Math.abs(pct).toFixed(0)}% from last month — nice.`);
    }
  }

  if (prevTotalIncome > 0 && totalIncome > 0) {
    const pct = ((totalIncome - prevTotalIncome) / prevTotalIncome) * 100;
    if (pct < -10) {
      suggestions.push(`Income is down ${Math.abs(pct).toFixed(0)}% from last month.`);
    }
  }

  return suggestions;
};

exports.getMonthlyReport = async (req, res) => {
  try {
    const { month } = req.query;
    if (!month || !/^[A-Za-z]{3} \d{4}$/.test(month)) {
      return res.status(400).json({ message: "month is required, e.g. 'Sep 2026'" });
    }

    const [income, expense] = await Promise.all([
      readAll("income"),
      readAll("expense"),
    ]);

    const prevMonth = previousMonthLabel(month);

    const monthIncome = income.filter((t) => monthLabelOf(t.date) === month);
    const monthExpense = expense.filter((t) => monthLabelOf(t.date) === month);
    const prevMonthIncome = income.filter((t) => monthLabelOf(t.date) === prevMonth);
    const prevMonthExpense = expense.filter((t) => monthLabelOf(t.date) === prevMonth);

    const totalIncome = total(monthIncome);
    const totalExpense = total(monthExpense);
    const expenseByCategory = sumByCategory(monthExpense);
    const prevExpenseByCategory = sumByCategory(prevMonthExpense);

    const suggestions = buildSuggestions({
      totalIncome,
      totalExpense,
      prevTotalIncome: total(prevMonthIncome),
      prevTotalExpense: total(prevMonthExpense),
      expenseByCategory,
      prevExpenseByCategory,
    });

    res.json({
      month,
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense,
      incomeByCategory: sumByCategory(monthIncome),
      expenseByCategory,
      transactionCount: monthIncome.length + monthExpense.length,
      suggestions,
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
