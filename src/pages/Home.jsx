import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h1 className="text-center text-4xl font-extrabold text-gray-900">
          ISP Management System
        </h1>
        <p className="mt-6 text-center text-xl text-gray-600">
          Streamline your Internet Service Provider operations
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Welcome to Your ISP Management Solution
              </h2>
              <p className="text-gray-600 mb-6">
                Efficiently manage customer accounts, track services, 
                monitor network performance, and streamline billing 
                all from one powerful platform.
              </p>
            </div>

            <div className="flex flex-col space-y-4">
            <Link 
                to="/register" 
                className="w-full flex justify-center py-3 px-4 
                border rounded-md shadow-sm 
                text-lg font-medium text-indigo-600 bg-white 
                border-indigo-600 hover:bg-indigo-50 focus:outline-none"
              >
                Register
              </Link>
              
              <Link 
                to="/login" 
                className="w-full flex justify-center py-3 px-4 
                border border-transparent rounded-md shadow-sm 
                text-lg font-medium text-white bg-indigo-600 
                hover:bg-indigo-700 focus:outline-none"
              >
                Log In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;