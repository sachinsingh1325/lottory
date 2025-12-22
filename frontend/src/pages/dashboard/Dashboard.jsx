import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { walletService } from '../../services/walletService'
import { useAuthStore } from '../../store/authStore'

const Dashboard = () => {
  const { user } = useAuthStore()
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const response = await walletService.getBalance()
        setBalance(response.data)
      } catch (error) {
        console.error('Failed to fetch balance:', error)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchBalance()
    }
  }, [user])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome back, {user?.profile?.firstName}!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700">Wallet Balance</h3>
          <p className="text-3xl font-bold text-primary-600 mt-2">
            {loading ? '...' : `₹${((balance?.balance || 0) / 100).toFixed(2)}`}
          </p>
          <Link to="/wallet" className="text-primary-600 hover:text-primary-700 text-sm mt-2 inline-block">
            View Wallet →
          </Link>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700">KYC Status</h3>
          <p className="text-lg mt-2">
            <span className={`px-3 py-1 rounded-full text-sm ${
              user?.kyc?.status === 'verified' 
                ? 'bg-green-100 text-green-800' 
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {user?.kyc?.status || 'Not Submitted'}
            </span>
          </p>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700">Quick Actions</h3>
          <div className="mt-4 space-y-2">
            <Link to="/games" className="block btn btn-primary text-center">
              Play Games
            </Link>
            <Link to="/wallet" className="block btn btn-secondary text-center">
              Add Money
            </Link>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
        <p className="text-gray-500">No recent activity</p>
      </div>
    </div>
  )
}

export default Dashboard

