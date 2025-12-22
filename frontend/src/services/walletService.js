import api from './api'

export const walletService = {
  getBalance: async () => {
    return api.get('/wallet/balance')
  },

  deposit: async (data) => {
    return api.post('/wallet/deposit', data)
  },

  withdraw: async (data) => {
    return api.post('/wallet/withdraw', data)
  },

  getTransactions: async (filters = {}) => {
    const params = new URLSearchParams(filters)
    return api.get(`/wallet/transactions?${params}`)
  },
}

