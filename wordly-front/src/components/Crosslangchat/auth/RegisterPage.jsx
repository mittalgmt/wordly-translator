// import React, { useState } from 'react';
// import { useAuth } from '../context/AuthContext';
// import { TextField, Button, Container, Typography, Link } from '@mui/material';
// import { Link as RouterLink } from 'react-router-dom';

// const RegisterPage = () => {
//     const [username, setUsername] = useState('');
//     const [email, setEmail] = useState('');
//     const [error, setError] = useState(''); 
//     const [password, setPassword] = useState('');
//     const { register } = useAuth();

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         try {
//             await register(username, email, password);
//             navigate('/profile');
//         } catch (error) {
//             setError(error.message);
//         }
//     };
//     return (
//         <Container maxWidth="xs">
//              <Typography variant="h4" gutterBottom>Register</Typography>
//             {error && (
//                 <Typography color="error" sx={{ mb: 2 }}>
//                     {error}
//                 </Typography>
//             )}
//             <form onSubmit={handleSubmit}>
//                 <TextField
//                     fullWidth
//                     margin="normal"
//                     label="Username"
//                     value={username}
//                     onChange={(e) => setUsername(e.target.value)}
//                     required
//                 />
//                 <TextField
//                     fullWidth
//                     margin="normal"
//                     label="Email"
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     required
//                 />
//                 <TextField
//                     fullWidth
//                     margin="normal"
//                     label="Password"
//                     type="password"
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     required
//                 />
//                 <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }}>
//                     Register
//                 </Button>
//                 <Typography variant="body2" sx={{ mt: 2 }}>
//                     Already have an account?{' '}
//                     <Link component={RouterLink} to="/login">
//                         Login here
//                     </Link>
//                 </Typography>
//             </form>
//         </Container>
//     );
// };

// export default RegisterPage;

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link as RouterLink } from 'react-router-dom';

const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [password, setPassword] = useState('');
    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, email, password);
            navigate('/profile');
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-black via-purple-900 to-black p-5">
            <div className="w-full max-w-md p-8 bg-gray-900 text-white rounded-xl shadow-2xl border border-purple-500">
                <h2 className="text-3xl font-bold text-center text-purple-400 mb-6">Register</h2>

                {error && (
                    <div className="bg-red-500 text-white p-3 rounded mb-4 text-sm text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="bg-gray-800 rounded-lg border border-purple-500 p-3">
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="bg-transparent w-full focus:outline-none text-white placeholder-gray-400"
                            required
                        />
                    </div>

                    <div className="bg-gray-800 rounded-lg border border-purple-500 p-3">
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="bg-transparent w-full focus:outline-none text-white placeholder-gray-400"
                            required
                        />
                    </div>

                    <div className="bg-gray-800 rounded-lg border border-purple-500 p-3">
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="bg-transparent w-full focus:outline-none text-white placeholder-gray-400"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-500 transition"
                    >
                        Register
                    </button>
                </form>

                <p className="text-center text-gray-400 mt-4">
                    Already have an account?{' '}
                    <RouterLink to="/login" className="text-purple-400 hover:underline">
                        Login here
                    </RouterLink>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
