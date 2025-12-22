import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { gameService } from '../../services/gameService'

const GameList = () => {
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchGames = async () => {
      try {
        const response = await gameService.getGames()
        setGames(response.data?.games || [])
      } catch (error) {
        console.error('Failed to fetch games:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchGames()
  }, [])

  if (loading) {
    return <div className="text-center py-12">Loading games...</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Available Games</h1>
        <p className="mt-2 text-gray-600">Choose a game to play</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No games available at the moment
          </div>
        ) : (
          games.map((game) => (
            <Link
              key={game._id}
              to={`/games/${game._id}`}
              className="card hover:shadow-lg transition-shadow"
            >
              <h3 className="text-xl font-semibold mb-2">{game.name}</h3>
              <p className="text-gray-600 mb-4">Type: {game.type}</p>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-primary-600">
                  ₹{(game.ticketPrice || 0) / 100}
                </span>
                <span className="btn btn-primary">Play Now</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}

export default GameList

