import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { TextField, Button, Container, Typography, Avatar } from '@mui/material';

const ProfilePage = () => {
    const { user, logout } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        bio: '',
    });

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username,
                email: user.email,
                bio: user.bio || '',
            });
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.patch('http://localhost:8000/api/profile', formData);
            alert('Profile updated successfully');
        } catch (error) {
            alert('Update failed');
        }
    };

    return (
        <Container maxWidth="xs">
            <Typography variant="h4" gutterBottom>Profile</Typography>
            <Avatar sx={{ width: 100, height: 100, mb: 2 }}>
                {user?.username[0]}
            </Avatar>
            <form onSubmit={handleSubmit}>
                <TextField
                    fullWidth
                    margin="normal"
                    label="Username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                />
                <TextField
                    fullWidth
                    margin="normal"
                    label="Email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                />
                <TextField
                    fullWidth
                    margin="normal"
                    label="Bio"
                    multiline
                    rows={4}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                />
                <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }}>
                    Update Profile
                </Button>
                <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    sx={{ mt: 2 }}
                    onClick={logout}
                >
                    Logout
                </Button>
            </form>
        </Container>
    );
};

export default ProfilePage;