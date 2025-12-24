// AdminRevenue.tsx - Trang quản lý doanh thu cho admin
import { useState, useEffect } from 'react';
import { CreditsService } from '../services/CreditsService';
import DailyPurchaseChart from '../components/DailyPurchaseChart';
import './AdminRevenue.css';

export default function AdminRevenue() {
  const [creditTransactions, setCreditTransactions] = useState<any[]>([]);
  const [creditStats, setCreditStats] = useState<any>({});
  const [dailyPurchaseData, setDailyPurchaseData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load data
  const loadData = async () => {
    try {
      setLoading(true);
      const [transactions, creditStatsData, dailyData] = await Promise.all([
        CreditsService.getCreditTransactions(200),
        CreditsService.getCreditStats(),
        CreditsService.getDailyPurchaseStats(7) // Last 7 days
      ]);
      
      setCreditTransactions(transactions);
      setCreditStats(creditStatsData);
      setDailyPurchaseData(dailyData);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="admin-revenue">
      <div className="admin-revenue-header">
        <h1>Revenue Management</h1>
        
        {/* Overview Stats */}
        <div className="overview-stats">
          <div className="stat-card highlight">
            <span className="stat-number">{creditStats.totalPurchases || 0}</span>
            <span className="stat-label">Total Credits Purchased</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{creditStats.totalUsage || 0}</span>
            <span className="stat-label">Total Credits Used</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{creditStats.totalTransactions || 0}</span>
            <span className="stat-label">Total Transactions</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <span>Loading data...</span>
        </div>
      ) : (
        <div className="credits-section">
          {/* Daily Chart */}
          <div className="chart-container">
            <DailyPurchaseChart data={dailyPurchaseData} />
          </div>
          
          {/* Credit Transactions Table */}
          <div className="credits-table-container">
            <table className="credits-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Service</th>
                  <th>Description</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {creditTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="user-info">
                      <div className="user-email">{transaction.user_profiles?.email}</div>
                      <div className="user-name">{transaction.user_profiles?.full_name || 'Not updated'}</div>
                    </td>
                    <td>
                      <span 
                        className={`transaction-type ${transaction.type}`}
                      >
                        {transaction.type}
                      </span>
                    </td>
                    <td className={`amount ${transaction.amount > 0 ? 'positive' : 'negative'}`}>
                      {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                    </td>
                    <td className="service-type">
                      {transaction.service_type || '-'}
                    </td>
                    <td className="description">
                      {transaction.description}
                    </td>
                    <td className="date">{formatDate(transaction.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {creditTransactions.length === 0 && (
              <div className="empty-state">
                <span>No credit transactions yet</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}