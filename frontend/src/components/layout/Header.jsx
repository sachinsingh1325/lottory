import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

const Header = () => {
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-primary-600">
              Lottery Platform
            </Link>
          </div>

          <nav className="flex items-center space-x-4">
            {user && (
              <>
                <span className="text-gray-700">
                  {user.profile?.firstName} {user.profile?.lastName}
                </span>
                <span className="text-gray-500">|</span>
                <span className="text-primary-600 font-medium">
                  ₹{(user.wallet?.balance || 0) / 100}
                </span>
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary text-sm"
                >
                  Logout
                </button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Header

