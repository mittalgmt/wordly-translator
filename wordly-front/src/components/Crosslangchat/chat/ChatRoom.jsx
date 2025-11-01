
// import React, { useEffect, useRef, useState } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import { w3cwebsocket as W3CWebSocket } from "websocket";
// import { Button, Paper, Card, CardHeader, TextField, IconButton, Typography } from "@mui/material";
// import { styled } from "@mui/material/styles";
// import CloseIcon from '@mui/icons-material/Close';
// import { useAuth } from '../context/AuthContext';
// import { useTranslation } from '../context/TranslationContext';
// import LanguageSelector from './LanguageSelector';

// const StyledPaper = styled(Paper)(({ theme }) => ({
//   height: 500,
//   maxHeight: 500,
//   overflow: "auto",
//   boxShadow: "none",
//   marginTop: theme.spacing(4),
//   backgroundColor: theme.palette.background.paper,
// }));

// const ChatRoom = () => {
//   const { user } = useAuth();
//   const { targetLang } = useTranslation();
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [messages, setMessages] = useState([]);
//   const [value, setValue] = useState('');
//   const clientRef = useRef(null);
//   const [isConnected, setIsConnected] = useState(false);
//   const [room] = useState(location.state?.room || 'general');

//   useEffect(() => {
//     const newClient = new W3CWebSocket(`ws://127.0.0.1:8000/ws/${room}/`);
//     clientRef.current = newClient;

//     newClient.onopen = () => {
//       console.log("WebSocket Client Connected");
//       setIsConnected(true);
//     };

//     newClient.onmessage = (message) => {
//       const data = JSON.parse(message.data);
//       setMessages(prev => [...prev, {
//         id: Date.now(),
//         original: data.original,
//         translated: data.translated,
//         sender: data.sender,
//         lang: data.lang
//       }]);
//     };

//     newClient.onclose = () => {
//       setIsConnected(false);
//     };

//     return () => {
//       if (clientRef.current) {
//         clientRef.current.close();
//       }
//     };
//   }, [room]);

//   const handleDisconnect = () => {
//     navigate('/join');
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (clientRef.current && isConnected && value.trim()) {
//       clientRef.current.send(JSON.stringify({
//         type: "message",
//         text: value,
//         sender: user.username,
//         lang: targetLang
//       }));
//       setValue('');
//     }
//   };
//   const handleSendMessage = () => {
//     if (ws.current && inputText.trim()) {
//         ws.current.send(JSON.stringify({
//             text: inputText,
//             sender: user.username,
//             lang: targetLang
//         }));
//         setInputText('');
//     }
// };

// // Add this to your existing ChatRoom component
// useEffect(() => {
//     const handleStorageChange = (e) => {
//         if (e.key?.startsWith(TAB_ID) && e.key?.endsWith('token')) {
//             window.location.reload();
//         }
//     };

//     window.addEventListener('storage', handleStorageChange);
//     return () => window.removeEventListener('storage', handleStorageChange);
// }, []);

//   return (
//     <div>
//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//         <div style={{ color: 'text.primary' }}>
//           Room: {room} | User: {user?.username}
//         </div>
//         <IconButton 
//           onClick={handleDisconnect}
//           title="Leave room"
//           color="error"
//         >
//           <CloseIcon />
//         </IconButton>
//       </div>

//       <LanguageSelector />

//       <StyledPaper>
//         {messages.map((message) => (
//           <Card key={message.id} sx={{ 
//             mb: 2, 
//             bgcolor: 'background.paper',
//             boxShadow: 1
//           }}>
//             <CardHeader
//               title={message.sender}
//               titleTypographyProps={{ 
//                 sx: { 
//                   color: 'text.primary',
//                   fontWeight: 'bold',
//                   fontSize: '1.1rem'
//                 }
//               }}
//               subheader={message.translated}
//               subheaderTypographyProps={{ 
//                 sx: { 
//                   color: 'text.primary',
//                   direction: ['ar','he'].includes(message.lang) ? 'rtl' : 'ltr',
//                   fontSize: '1rem',
//                   lineHeight: 1.4
//                 }
//               }}
//             />
//             <Typography variant="caption" sx={{ 
//               px: 2, 
//               display: 'block', 
//               color: 'text.secondary',
//               fontStyle: 'italic',
//               fontSize: '0.8rem'
//             }}>
//               Original: {message.original}
//             </Typography>
//           </Card>
//         ))}
//       </StyledPaper>

//       <form onSubmit={handleSubmit}>
//         <TextField
//           fullWidth
//           variant="outlined"
//           label="Type your message"
//           value={value}
//           onChange={(e) => setValue(e.target.value)}
//           sx={{ 
//             mt: 3,
//             '& .MuiInputBase-input': {
//               color: 'text.primary'
//             },
//             '& .MuiInputLabel-root': {
//               color: 'text.secondary'
//             }
//           }}
//           disabled={!isConnected}
//           multiline
//           rows={2}
//         />
//         <Button
//           type="submit"
//           fullWidth
//           variant="contained"
//           color="primary"
//           sx={{ mt: 2 }}
//           disabled={!isConnected}
//         >
//           {isConnected ? "Send Message" : "Connecting..."}
//         </Button>
//       </form>
//     </div>
//   );
// };

// export default ChatRoom;


import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { w3cwebsocket as W3CWebSocket } from "websocket";
import { FaTimes } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';
import LanguageSelector from './LanguageSelector';

const ChatRoom = () => {
  const { user } = useAuth();
  const { targetLang } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [value, setValue] = useState('');
  const clientRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [room] = useState(location.state?.room || 'general');

  useEffect(() => {
      const newClient = new W3CWebSocket(`ws://127.0.0.1:8000/ws/${room}/?lang=${targetLang}`);
      clientRef.current = newClient;
    
    newClient.onopen = () => setIsConnected(true);

    newClient.onmessage = (message) => {
      const data = JSON.parse(message.data);
      if (data.type === 'message') {
        setMessages(prev => [...prev, {
          id: Date.now(),
          original: data.original,
          translated: data.translated,
          sender: data.sender,
          lang: data.lang
        }]);
      }
    };

    newClient.onclose = () => setIsConnected(false);

    return () => {
      if (clientRef.current) clientRef.current.close();
    };
  }, [room,targetLang]);

  const handleDisconnect = () => {
    navigate('/join');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (clientRef.current && isConnected && value.trim()) {
      clientRef.current.send(JSON.stringify({
        type: "message",
        text: value,
        sender: user.username,
        lang: targetLang
      }));
      setValue('');
    }
  };

  return (
    <div className="flex h-screen w-screen">
      <div className="flex flex-col bg-gradient-to-r from-black via-purple-900 to-black text-white p-4 w-full">
        <div className="flex justify-between items-center mb-4">
          <div className="text-purple-300 font-semibold">
            Room: {room} | User: {user?.username}
          </div>
          <button onClick={handleDisconnect} title="Leave Room">
            <FaTimes size={20} className="text-red-500 hover:text-red-400" />
          </button>
        </div>

        <LanguageSelector />

        <div className="flex-grow overflow-y-auto bg-gray-900 rounded-xl border border-purple-500 p-4 mb-4">
          {messages.map((message) => {
            const isSender = message.sender === user.username;
            const displayMessage = isSender ? message.original : message.translated;

            return (
              <div key={message.id} className="bg-gray-800 mb-3 p-4 rounded-lg border border-purple-600">
                <div className="font-bold text-purple-400">{message.sender}</div>
                <div className={`mt-1 text-white whitespace-pre-wrap ${['ar', 'he'].includes(message.lang) ? 'text-right' : 'text-left'}`}>
                  {displayMessage}
                </div>
                {!isSender && (
                  <div className="text-sm text-gray-400 italic mt-1">
                    Original: {message.original}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-auto">
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Type your message..."
            rows={2}
            className="w-full bg-gray-800 border border-purple-500 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-600 resize-none"
            disabled={!isConnected}
          />
          <button
            type="submit"
            disabled={!isConnected}
            className="w-full mt-3 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-lg transition"
          >
            {isConnected ? 'Send Message' : 'Connecting...'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatRoom;
