// import { useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useForm } from 'react-hook-form'
// import toast from 'react-hot-toast'
// import { authService } from '../../services/authService'

// const Register = () => {
//   const navigate = useNavigate()
//   const [loading, setLoading] = useState(false)

//   const {
//     register,
//     handleSubmit,
//     formState: { errors, isSubmitting }
//   } = useForm()

//   const onSubmit = async (data) => {
//     try {
//       setLoading(true)
  
//       const res = await authService.register(data)
//       console.log('REGISTER API RESPONSE 👉', res)
  
//       if (res?.success) {
//         toast.success(res.message || 'Registration successful! OTP sent')
        
//         // Store identifier for OTP verification
//         sessionStorage.setItem('registerIdentifier', data.mobile)
  
//         navigate('/verify-otp')
//       } else {
//         toast.error(res?.message || 'Registration failed')
//       }
  
//     } catch (error) {
//       console.error('REGISTER ERROR 👉', error)
  
//       toast.error(
//         error?.response?.data?.error?.message ||
//         error?.message ||
//         'Registration failed'
//       )
//     } finally {
//       setLoading(false)
//     }
//   }
  
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
//       <div className="max-w-md w-full space-y-8">
//         <div>
//           <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
//             Create your account
//           </h2>
//         </div>
//         <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
//           <div className="space-y-4">
//             <div>
//               <label htmlFor="email" className="block text-sm font-medium text-gray-700">
//                 Email
//               </label>
//               <input
//                 id="email"
//                 type="email"
//                 {...register('email', { required: 'Email is required' })}
//                 className="input mt-1"
//                 placeholder="Enter your email"
//               />
//               {errors.email && (
//                 <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
//               )}
//             </div>

//             <div>
//               <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">
//                 Mobile
//               </label>
//               <input
//                 id="mobile"
//                 type="tel"
//                 {...register('mobile', { required: 'Mobile number is required' })}
//                 className="input mt-1"
//                 placeholder="Enter your mobile number"
//               />
//               {errors.mobile && (
//                 <p className="mt-1 text-sm text-red-600">{errors.mobile.message}</p>
//               )}
//             </div>

//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
//                   First Name
//                 </label>
//                 <input
//                   id="firstName"
//                   type="text"
//                   {...register('firstName', { required: 'First name is required' })}
//                   className="input mt-1"
//                 />
//                 {errors.firstName && (
//                   <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
//                 )}
//               </div>

//               <div>
//                 <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
//                   Last Name
//                 </label>
//                 <input
//                   id="lastName"
//                   type="text"
//                   {...register('lastName', { required: 'Last name is required' })}
//                   className="input mt-1"
//                 />
//                 {errors.lastName && (
//                   <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
//                 )}
//               </div>
//             </div>

//             <div>
//               <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700">
//                 Date of Birth
//               </label>
//               <input
//                 id="dateOfBirth"
//                 type="date"
//                 {...register('dateOfBirth', { required: 'Date of birth is required' })}
//                 className="input mt-1"
//               />
//               {errors.dateOfBirth && (
//                 <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>
//               )}
//             </div>

//             <div>
//               <label htmlFor="state" className="block text-sm font-medium text-gray-700">
//                 State
//               </label>
//               <select
//                 id="state"
//                 {...register('state', { required: 'State is required' })}
//                 className="input mt-1"
//               >
//                 <option value="">Select state</option>
//                 <option value="MH">Maharashtra</option>
//                 <option value="DL">Delhi</option>
//                 <option value="KA">Karnataka</option>
//                 <option value="TN">Tamil Nadu</option>
//                 <option value="GJ">Gujarat</option>
//               </select>
//               {errors.state && (
//                 <p className="mt-1 text-sm text-red-600">{errors.state.message}</p>
//               )}
//             </div>
//           </div>

//           <div>
//             <button
//               type="submit"
//               disabled={loading}
//               className="btn btn-primary w-full"
//             >
//               {loading ? 'Registering...' : 'Register'}
//             </button>
//           </div>

//           <div className="text-center">
//             <p className="text-sm text-gray-600">
//               Already have an account?{' '}
//               <a href="/login" className="text-primary-600 hover:text-primary-700">
//                 Sign in
//               </a>
//             </p>
//           </div>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default Register





import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const Register = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  // Bypass function
  const enterAppDirectly = async () => {
    try {
      setLoading(true)

      // Hardcoded testing user (bypass registration)
      const testUser = {
        email: 'test@example.com',
        mobile: '9999999999',
        firstName: 'Test',
        lastName: 'User',
        dateOfBirth: '2000-01-01',
        state: 'DL',
        token: 'test-token' // agar app me token required ho
      }

      // Session store for testing
      sessionStorage.setItem('registerIdentifier', testUser.mobile)
      sessionStorage.setItem('token', testUser.token)

      toast.success('Entered app directly (test user)')

      navigate('/') // Redirect to dashboard
    } catch (error) {
      console.error('Bypass ERROR 👉', error)
      toast.error('Failed to enter app')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Enter App (Test Mode)
          </h2>
        </div>

        <div className="space-y-4">
          <button
            onClick={enterAppDirectly}
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? 'Loading...' : 'Enter App Directly'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Register
