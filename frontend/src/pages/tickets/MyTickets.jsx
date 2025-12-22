import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ticketService } from '../../services/ticketService'

const MyTickets = () => {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    status: '',
    page: 1,
  })

  useEffect(() => {
    fetchTickets()
  }, [filters.status, filters.page])

  const fetchTickets = async () => {
    try {
      const response = await ticketService.getTickets(filters)
      setTickets(response.data.tickets || [])
    } catch (error) {
      toast.error('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  const handleClaimPrize = async (ticketId) => {
    try {
      await ticketService.claimPrize(ticketId)
      toast.success('Prize claimed successfully!')
      fetchTickets()
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to claim prize')
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading tickets...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">My Tickets</h1>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
          className="input w-auto"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="won">Won</option>
          <option value="lost">Lost</option>
        </select>
      </div>

      {tickets.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600 mb-4">No tickets found</p>
          <Link to="/games" className="btn btn-primary">
            Browse Games
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tickets.map((ticket) => (
            <div key={ticket._id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="font-mono text-sm text-gray-500">{ticket.ticketNumber}</p>
                  <p className="font-semibold mt-1">{ticket.gameId?.name}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  ticket.status === 'won' ? 'bg-green-100 text-green-800' :
                  ticket.status === 'lost' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {ticket.status}
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-sm">
                  <span className="font-medium">Numbers:</span>{' '}
                  {ticket.numbers?.join(', ')}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Price:</span> ₹{(ticket.price || 0) / 100}
                </p>
                {ticket.drawId && (
                  <p className="text-sm">
                    <span className="font-medium">Draw:</span> {ticket.drawId.drawNumber}
                  </p>
                )}
                {ticket.prizeWon?.amount > 0 && (
                  <div className="mt-3 p-3 bg-green-50 rounded">
                    <p className="font-semibold text-green-800">
                      Prize: ₹{(ticket.prizeWon.amount || 0) / 100}
                    </p>
                    {!ticket.prizeWon.claimed && (
                      <button
                        onClick={() => handleClaimPrize(ticket._id)}
                        className="btn btn-primary text-sm mt-2 w-full"
                      >
                        Claim Prize
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyTickets

