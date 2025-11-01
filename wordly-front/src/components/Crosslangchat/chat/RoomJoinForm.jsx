import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RoomJoinForm = () => {
  const [room, setRoom] = useState('general');
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (room.trim()) {
      navigate('/chat', { state: { room } });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 w-full max-w-md mx-auto bg-gray-900 text-white p-8 rounded-xl shadow-2xl border border-purple-500">
      <h2 className="text-2xl font-bold text-purple-400 mb-4 text-center">
        Welcome, {user?.username}
      </h2>

      <label className="block text-sm font-medium text-purple-300 mb-1" htmlFor="room">
        Room Name
      </label>
      <input
        id="room"
        type="text"
        value={room}
        onChange={(e) => setRoom(e.target.value)}
        required
        className="w-full p-3 rounded-lg bg-gray-800 text-white border border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-600 mb-4"
        placeholder="Enter room name"
      />

      <button
        type="submit"
        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg transition"
      >
        Join Chat
      </button>
    </form>
  );
};

export default RoomJoinForm;
