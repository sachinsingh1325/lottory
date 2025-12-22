import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { gameService } from '../../services/gameService'
import { ticketService } from '../../services/ticketService'
import { useAuthStore } from '../../store/authStore'

const GameDetail = () => {
  const { gameId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [game, setGame] = useState(null)
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [selectedNumbers, setSelectedNumbers] = useState([])
  const [autoGenerate, setAutoGenerate] = useState(true)

  useEffect(() => {
    fetchGame()
  }, [gameId])

  const fetchGame = async () => {
    try {
      const response = await gameService.getGameById(gameId)
      setGame(response.data.game)
    } catch (error) {
      toast.error('Failed to load game')
      navigate('/games')
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async () => {
    if (!user) {
      toast.error('Please login to purchase tickets')
      navigate('/login')
      return
    }

    try {
      setPurchasing(true)
      const data = {
        gameId,
        quantity,
        numbers: autoGenerate ? null : selectedNumbers,
      }

      const response = await ticketService.purchaseTickets(data)
      toast.success('Tickets purchased successfully!')
      navigate('/tickets')
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Purchase failed')
    } finally {
      setPurchasing(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading game...</div>
  }

  if (!game) {
    return <div className="text-center py-12">Game not found</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{game.name}</h1>
        <p className="mt-2 text-gray-600">Type: {game.type}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Game Information</h2>
            <div className="space-y-2">
              <p><span className="font-medium">Ticket Price:</span> ₹{(game.config?.ticketPrice || 0) / 100}</p>
              <p><span className="font-medium">Next Draw:</span> {game.nextDraw ? new Date(game.nextDraw).toLocaleString() : 'N/A'}</p>
              <p><span className="font-medium">Prize Pool:</span> ₹{(game.prizePool?.current || 0) / 100}</p>
            </div>
          </div>

          {game.recentDraws && game.recentDraws.length > 0 && (
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Recent Draws</h2>
              <div className="space-y-3">
                {game.recentDraws.map((draw) => (
                  <div key={draw._id} className="p-3 bg-gray-50 rounded">
                    <p className="font-medium">{draw.drawNumber}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(draw.drawDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm">
                      Winning Numbers: {draw.winningNumbers?.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Purchase Tickets</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                max={game.config?.maxTicketsPerUser || 10}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="input"
              />
            </div>

            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={autoGenerate}
                  onChange={(e) => setAutoGenerate(e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm">Auto-generate numbers</span>
              </label>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-gray-600 mb-2">Total Amount</p>
              <p className="text-2xl font-bold text-primary-600">
                ₹{((game.config?.ticketPrice || 0) * quantity) / 100}
              </p>
            </div>

            <button
              onClick={handlePurchase}
              disabled={purchasing || !user}
              className="btn btn-primary w-full"
            >
              {purchasing ? 'Processing...' : 'Purchase Tickets'}
            </button>

            {!user && (
              <p className="text-sm text-center text-gray-500">
                <a href="/login" className="text-primary-600">Login</a> to purchase
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default GameDetail

