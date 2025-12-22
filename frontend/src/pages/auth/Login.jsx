// import { useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useForm } from 'react-hook-form'
// import toast from 'react-hot-toast'
// import { authService } from '../../services/authService'
// import { useAuthStore } from '../../store/authStore'

// const Login = () => {
//   const navigate = useNavigate()
//   const { setAuth } = useAuthStore()
//   const [loading, setLoading] = useState(false)
//   const { register, handleSubmit, formState: { errors } } = useForm()

//   const onSubmit = async (data) => {
//     try {
//       setLoading(true)
//       const identifier = data.email || data.mobile
      
//       // Send OTP
//       await authService.sendOTP({ [data.email ? 'email' : 'mobile']: identifier })
      
//       // Store identifier for OTP verification
//       sessionStorage.setItem('loginIdentifier', identifier)
//       sessionStorage.setItem('loginMethod', data.email ? 'email' : 'mobile')
      
//       toast.success('OTP sent successfully')
//       navigate('/verify-otp')
//     } catch (error) {
//       toast.error(error.response?.data?.error?.message || 'Failed to send OTP')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-md w-full space-y-8">
//         <div>
//           <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
//             Sign in to your account
//           </h2>
//         </div>
//         <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
//           <div className="space-y-4">
//             <div>
//               <label htmlFor="email" className="block text-sm font-medium text-gray-700">
//                 Email or Mobile
//               </label>
//               <input
//                 id="email"
//                 type="text"
//                 {...register('email', { required: 'Email or mobile is required' })}
//                 className="input mt-1"
//                 placeholder="Enter email or mobile number"
//               />
//               {errors.email && (
//                 <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
//               )}
//             </div>
//           </div>

//           <div>
//             <button
//               type="submit"
//               disabled={loading}
//               className="btn btn-primary w-full"
//             >
//               {loading ? 'Sending OTP...' : 'Send OTP'}
//             </button>
//           </div>

//           <div className="text-center">
//             <p className="text-sm text-gray-600">
//               Don't have an account?{' '}
//               <a href="/register" className="text-primary-600 hover:text-primary-700">
//                 Register
//               </a>
//             </p>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default Login





import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuthStore } from '../../store/authStore'

const Login = () => {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [loading, setLoading] = useState(false)

  // Bypass login for testing
  const bypassLogin = async () => {
    try {
      setLoading(true)

      const testUser = {
        email: 'test@example.com',
        mobile: '9999999999',
        token: 'test-token',
        firstName: 'Test',
        lastName: 'User',
      }

      // Store in session for testing
      sessionStorage.setItem('loginIdentifier', testUser.mobile)
      sessionStorage.setItem('token', testUser.token)

      // Update auth store
      setAuth({ isAuthenticated: true, user: testUser })

      toast.success('Logged in as test user')
      navigate('/') // Redirect to dashboard
    } catch (error) {
      console.error('Bypass login error', error)
      toast.error('Failed to login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account (Test Bypass)
          </h2>
        </div>

        <div className="space-y-4">
          <button
            onClick={bypassLogin}
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? 'Logging in...' : 'Login Directly (Test User)'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Login

