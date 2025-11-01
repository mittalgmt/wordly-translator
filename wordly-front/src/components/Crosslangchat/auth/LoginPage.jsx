// import React, { useState } from 'react';
// import { useAuth } from '../context/AuthContext';
// import { useNavigate } from 'react-router-dom';
// import { TextField, Button, Container, Typography, Link } from '@mui/material';
// import { Link as RouterLink } from 'react-router-dom';

// const LoginPage = () => {
//     const [username, setUsername] = useState('');
//     const [password, setPassword] = useState('');
//     const [error, setError] = useState('');
//     const { login } = useAuth();
//     const navigate = useNavigate();

//     // Add error boundary and debug logging
//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         if (!username || !password) {
//             setError('Both username and password are required');
//             return;
//         }
//         try {
//             await login(username, password);
//             navigate('/join');
//         } catch (error) {
//             setError(error.message);
//         }
//     };

//     return (
//         <Container maxWidth="xs">
//             <Typography variant="h4" gutterBottom>Login</Typography>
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
//                     label="Password"
//                     type="password"
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     required
//                 />
//                 <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }}>
//                     Login
//                 </Button>
//                 <Typography variant="body2" sx={{ mt: 2 }}>
//                     Don't have an account?{' '}
//                     <Link component={RouterLink} to="/register">
//                         Register here
//                     </Link>
//                 </Typography>
//             </form>
//         </Container>
//     );
// };

// export default LoginPage;

import React, { useState } from 'react';
import { useAuth } from "../context/AuthContext";
import { useNavigate } from 'react-router-dom';
import { Link as RouterLink } from 'react-router-dom';

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username || !password) {
            setError('Both username and password are required');
            return;
        }
        try {
            await login(username, password);
            navigate('/join');
        } catch (error) {
            setError(error.message);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-black via-purple-900 to-black p-5">
            <div className="w-full max-w-md p-8 bg-gray-900 text-white rounded-xl shadow-2xl border border-purple-500">
                <h2 className="text-3xl font-bold text-center text-purple-400 mb-6">Login</h2>

                {error && (
                    <div className="bg-red-500 text-white p-3 rounded mb-4 text-sm text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="flex items-center bg-gray-800 rounded-lg border border-purple-500 p-3">
                        <input
                            type="text"
                            placeholder="Username or Email"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="bg-transparent w-full focus:outline-none text-white placeholder-gray-400"
                            required
                        />
                    </div>

                    <div className="flex items-center bg-gray-800 rounded-lg border border-purple-500 p-3">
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
                        Sign In
                    </button>
                </form>

                <p className="text-center text-gray-400 mt-4">
                    Don't have an account?{' '}
                    <RouterLink
                        to="/register"
                        className="text-purple-400 hover:underline"
                    >
                        Register here
                    </RouterLink>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
