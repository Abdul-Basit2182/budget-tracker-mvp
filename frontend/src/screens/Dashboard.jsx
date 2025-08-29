import TransactionForm from "../components/TransactionForm";
import CategoryChart from "../components/CategoryChart";
import { useState, useEffect } from "react";
import axios from "axios";

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await axios.get("https://budget-tracker-mvp.onrender.com/api/transactions");
        setTransactions(response.data);
      } catch (error) {
        console.error("Error fetching transactions:", error);
      }
    };
    fetchTransactions();
  }, []);

  const handleAddTransaction = (newTransaction) => {
    setTransactions((prev) => [...prev, newTransaction]);
  };

  const handleDeleteTransaction = async (id) => {
    try {
      await axios.delete(`https://budget-tracker-mvp.onrender.com/api/transactions/${id}`);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Error deleting transaction:", error);
    }
  };

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expense;

  return (
    <div className="container">
      <h1 className="title">Budget Tracker</h1>

      {/* Transaction Form */}
      <TransactionForm onAdd={handleAddTransaction} />

      {/* Summary */}
      <div className="summary">
        <div className="summary-card income-card">
          <h3>Income</h3>
          <p>${income}</p>
        </div>
        <div className="summary-card expense-card">
          <h3>Expenses</h3>
          <p>${expense}</p>
        </div>
        <div className="summary-card balance-card">
          <h3>Balance</h3>
          <p>${balance}</p>
        </div>
      </div>

      {/* Category Chart */}
      <div className="chart-container">
        <CategoryChart transactions={transactions} />
      </div>

      {/* Transactions List */}
      <div className="transactions">
        <h2>Transactions</h2>
        {transactions.length === 0 ? (
          <p className="no-transactions">No transactions yet.</p>
        ) : (
          <ul>
            {transactions.map((t) => (
              <li key={t.id} className={`transaction-item ${t.type}`}>
                <div>
                  <strong>{t.title}</strong> - ${t.amount} ({t.category})
                </div>
                <button
                  className="delete-btn"
                  onClick={() => handleDeleteTransaction(t.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
