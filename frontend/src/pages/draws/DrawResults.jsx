import { useEffect, useState } from 'react'
import { drawService } from '../../services/drawService'

const DrawResults = () => {
  const [upcomingDraws, setUpcomingDraws] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUpcomingDraws()
  }, [])

  const fetchUpcomingDraws = async () => {
    try {
      const response = await drawService.getUpcomingDraws()
      setUpcomingDraws(response.data.draws || [])
    } catch (error) {
      console.error('Failed to load draws:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading draws...</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Draw Results</h1>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Upcoming Draws</h2>
        {upcomingDraws.length === 0 ? (
          <p className="text-gray-500">No upcoming draws</p>
        ) : (
          <div className="space-y-3">
            {upcomingDraws.map((draw) => (
              <div key={draw._id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{draw.gameId?.name}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(draw.drawDate).toLocaleString()}
                    </p>
                    <p className="text-sm font-mono text-gray-500 mt-1">
                      {draw.drawNumber}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                    Scheduled
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Results</h2>
        <p className="text-gray-500">Recent draw results will appear here</p>
      </div>
    </div>
  )
}

export default DrawResults

