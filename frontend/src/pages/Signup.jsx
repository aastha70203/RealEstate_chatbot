// frontend/src/pages/Signup.jsx
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

export default function Signup() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
      };

      const res = await API.post('/auth/signup', payload);
      
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      
      toast.success("Account created successfully!");
      navigate('/'); 
    } catch (err) {
      const msg = err.response?.data?.message || "Signup failed";
      toast.error(msg);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-4">
      {/* Glassmorphism Card */}
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-2xl overflow-hidden p-8 relative">
        
        {/* Decorative circle for visual interest */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold mb-2 text-center text-white tracking-tight">
            Get Started
          </h2>
          <p className="text-center text-indigo-100 mb-8 text-sm">
            Create your professional account today
          </p>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-indigo-100 uppercase tracking-wider ml-1">Full Name</label>
              <input 
                {...register("name", { required: "Name is required" })} 
                placeholder="John Doe" 
                className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-black/30 transition-all duration-200"
              />
              {errors.name && <p className="text-pink-300 text-xs ml-1 font-medium">{errors.name.message}</p>}
            </div>

            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-indigo-100 uppercase tracking-wider ml-1">Email</label>
              <input 
                {...register("email", { required: "Email is required" })} 
                placeholder="you@example.com" 
                type="email"
                className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-black/30 transition-all duration-200"
              />
              {errors.email && <p className="text-pink-300 text-xs ml-1 font-medium">{errors.email.message}</p>}
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-indigo-100 uppercase tracking-wider ml-1">Password</label>
              <input 
                {...register("password", { required: "Password is required", minLength: { value: 6, message: "Min 6 chars" } })} 
                placeholder="••••••••" 
                type="password"
                className="w-full px-4 py-3 rounded-xl bg-black/20 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-black/30 transition-all duration-200"
              />
              {errors.password && <p className="text-pink-300 text-xs ml-1 font-medium">{errors.password.message}</p>}
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-white text-indigo-600 font-bold py-3.5 px-4 rounded-xl shadow-lg hover:bg-gray-50 focus:ring-4 focus:ring-white/30 transform hover:-translate-y-0.5 transition-all duration-200 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Creating...' : 'Sign Up'}
            </button>
          </form>

          <p className="mt-8 text-center text-indigo-200 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-white font-semibold hover:underline hover:text-white transition-colors">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}