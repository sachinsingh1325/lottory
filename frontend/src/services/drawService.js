import api from './api'

export const drawService = {
  getDrawById: async (drawId) => {
    return api.get(`/draws/${drawId}`)
  },

  getUpcomingDraws: async () => {
    return api.get('/draws/upcoming')
  },
}

