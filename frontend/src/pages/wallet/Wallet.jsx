import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { walletService } from '../../services/walletService'

const Wallet = () => {
  const [balance, setBalance] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [depositAmount, setDepositAmount] = useState('')
  const [showDeposit, setShowDeposit] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [balanceRes, transactionsRes] = await Promise.all([
        walletService.getBalance(),
        walletService.getTransactions({ limit: 10 }),
      ])
      setBalance(balanceRes.data)
      setTransactions(transactionsRes.data?.transactions || [])
    } catch (error) {
      toast.error('Failed to fetch wallet data')
    } finally {
      setLoading(false)
    }
  }

  const handleDeposit = async (e) => {
    e.preventDefault()
    try {
      await walletService.deposit({
        amount: parseFloat(depositAmount),
        paymentMethod: 'upi',
        gateway: 'razorpay',
      })
      toast.success('Payment initialized')
      setShowDeposit(false)
      setDepositAmount('')
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Deposit failed')
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Wallet</h1>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-semibold">Balance</h2>
            <p className="text-4xl font-bold text-primary-600 mt-2">
              ₹{((balance?.balance || 0) / 100).toFixed(2)}
            </p>
          </div>
          <button
            onClick={() => setShowDeposit(!showDeposit)}
            className="btn btn-primary"
          >
            Add Money
          </button>
        </div>

        {showDeposit && (
          <form onSubmit={handleDeposit} className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex gap-4">
              <input
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="Enter amount"
                className="input flex-1"
                min="100"
                step="100"
                required
              />
              <button type="submit" className="btn btn-primary">
                Deposit
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
        {transactions.length === 0 ? (
          <p className="text-gray-500">No transactions yet</p>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div key={tx._id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">{tx.type}</p>
                  <p className="text-sm text-gray-500">{tx.description}</p>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    tx.type === 'deposit' || tx.type === 'prize_win' 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {tx.type === 'deposit' || tx.type === 'prize_win' ? '+' : '-'}
                    ₹{(tx.amount / 100).toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500">{tx.status}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Wallet

