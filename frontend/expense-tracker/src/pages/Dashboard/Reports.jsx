import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import InfoCard from "../../components/Cards/InfoCard";
import CustomPieChart from "../../components/Charts/CustomPieChart";
import { getAvailableMonths } from "../../components/MonthFilterBar";
import { addThousandsSeparator } from "../../utils/helper";
import { LuWalletMinimal, LuHandCoins, LuPiggyBank, LuLightbulb, LuDownload, LuChevronDown } from "react-icons/lu";

const INCOME_COLORS = ["#875CF5", "#10B981", "#FA2C37", "#FF6900", "#3B82F6", "#F59E0B"];
const EXPENSE_COLORS = ["#FA2C37", "#FF6900", "#875CF5", "#3B82F6", "#10B981", "#F59E0B"];

const Reports = () => {
  const [months, setMonths] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  // Build the list of available months from both income and expense history
  useEffect(() => {
    const loadMonths = async () => {
      try {
        const [incomeRes, expenseRes] = await Promise.all([
          axiosInstance.get(API_PATHS.INCOME.GET_ALL_INCOME),
          axiosInstance.get(API_PATHS.EXPENSE.GET_ALL_EXPENSE),
        ]);

        const available = getAvailableMonths([
          ...(incomeRes.data || []),
          ...(expenseRes.data || []),
        ]);

        setMonths(available);
        if (available.length > 0) setSelectedMonth(available[0]);
      } catch (error) {
        console.log("Something went wrong loading months.", error);
      }
    };

    loadMonths();
  }, []);

  useEffect(() => {
    if (!selectedMonth) return;

    const loadReport = async () => {
      setLoading(true);
      try {
        const response = await axiosInstance.get(
          API_PATHS.REPORTS.GET_MONTHLY(selectedMonth)
        );
        setReport(response.data);
      } catch (error) {
        console.log("Something went wrong loading the report.", error);
      } finally {
        setLoading(false);
      }
    };

    loadReport();
  }, [selectedMonth]);

  const net = report?.net ?? 0;

  const incomeChartData = useMemo(
    () =>
      (report?.incomeByCategory || []).map((c) => ({
        name: c.category,
        amount: c.amount,
      })),
    [report]
  );

  const expenseChartData = useMemo(
    () =>
      (report?.expenseByCategory || []).map((c) => ({
        name: c.category,
        amount: c.amount,
      })),
    [report]
  );

  return (
    <DashboardLayout activeMenu="Reports">
      <div className="my-5 mx-auto">
        <div className="card flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <h5 className="text-lg">Monthly Report</h5>
            <p className="text-xs text-gray-400 mt-0.5">
              Income, expenses, where it went, and a few suggestions based on
              this month's numbers.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-44">
              <select
                className="w-full appearance-none text-sm text-slate-100 bg-slate-800/70 border border-slate-700 rounded-lg pl-3 pr-9 py-2 outline-none focus:border-primary/60 cursor-pointer transition-colors"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {months.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>
              <LuChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-base" />
            </div>

            <button className="card-btn" onClick={() => window.print()}>
              <LuDownload className="text-base" /> Download PDF
            </button>
          </div>
        </div>

        {months.length === 0 && (
          <div className="card mt-6">
            <p className="text-sm text-slate-500">
              No income or expenses logged yet — add some, then come back here
              for a monthly report.
            </p>
          </div>
        )}

        {report && (
          <>
            <h5 className="text-lg mt-6 mb-3 hidden print:block">
              Monthly Report — {report.month}
            </h5>

            {report.transactionCount === 0 ? (
              <div className="card mt-2">
                <p className="text-sm text-slate-500">
                  No income or expenses logged for {report.month}.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-2">
                  <InfoCard
                    icon={<LuWalletMinimal />}
                    label="Income"
                    value={addThousandsSeparator(report.totalIncome)}
                    color="bg-emerald-500"
                  />
                  <InfoCard
                    icon={<LuHandCoins />}
                    label="Expenses"
                    value={addThousandsSeparator(report.totalExpense)}
                    color="bg-rose-500"
                  />
                  <InfoCard
                    icon={<LuPiggyBank />}
                    label="Net Savings"
                    value={addThousandsSeparator(net)}
                    color={net >= 0 ? "bg-primary" : "bg-rose-500"}
                  />
                </div>

                <div className="card mt-6">
                  <h5 className="text-lg flex items-center gap-2">
                    <LuLightbulb className="text-amber-400" /> Suggestions
                  </h5>
                  <ul className="mt-3 space-y-2">
                    {report.suggestions.map((s, i) => (
                      <li key={i} className="text-sm text-slate-300 flex gap-2">
                        <span className="text-slate-600">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div className="card">
                    <h5 className="text-lg">Income by Category</h5>
                    {incomeChartData.length > 0 ? (
                      <CustomPieChart
                        data={incomeChartData}
                        label="Income"
                        totalAmount={`$${report.totalIncome.toLocaleString()}`}
                        showTextAnchor
                        showLegendAmount
                        colors={INCOME_COLORS}
                      />
                    ) : (
                      <p className="text-sm text-slate-500 mt-4">
                        No income logged this month.
                      </p>
                    )}
                  </div>

                  <div className="card">
                    <h5 className="text-lg">Where You Spent the Most</h5>
                    {expenseChartData.length > 0 ? (
                      <CustomPieChart
                        data={expenseChartData}
                        label="Expenses"
                        totalAmount={`$${report.totalExpense.toLocaleString()}`}
                        showTextAnchor
                        showLegendAmount
                        colors={EXPENSE_COLORS}
                      />
                    ) : (
                      <p className="text-sm text-slate-500 mt-4">
                        No expenses logged this month.
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {loading && !report && (
          <div className="card mt-6">
            <p className="text-sm text-slate-500">Loading report...</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Reports;
