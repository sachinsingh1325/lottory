import api from './api'

export const gameService = {
  getGames: async (filters = {}) => {
    const params = new URLSearchParams(filters)
    return api.get(`/games?${params}`)
  },

  getGameById: async (gameId) => {
    return api.get(`/games/${gameId}`)
  },

  getGameDraws: async (gameId, page = 1) => {
    return api.get(`/games/${gameId}/draws?page=${page}`)
  },
}

