import api from './api'

export const ticketService = {
  purchaseTickets: async (data) => {
    return api.post('/tickets/purchase', data)
  },

  getTickets: async (filters = {}) => {
    const params = new URLSearchParams(filters)
    return api.get(`/tickets?${params}`)
  },

  getTicketById: async (ticketId) => {
    return api.get(`/tickets/${ticketId}`)
  },

  claimPrize: async (ticketId) => {
    return api.post(`/tickets/${ticketId}/claim`)
  },
}

