import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
import './App.css'
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import HomeContainer from '../src/components/HomeContainer';
import LoginPage from "../src/components/Crosslangchat/auth/LoginPage";
import RegisterPage from "../src/components/Crosslangchat/auth/RegisterPage"
import TextTranslator from '../src/components/TextTranslator';
import DocumentTranslator from '../src/components/DocumentTranslator';
import AudiotoText from '../src/components/AudiotoText';
import TextToAudio from '../src/components/Texttoaudio';
import ImageTranslator  from '../src/components/ImageTranslator';
import Test from '../src/components/test'
import Profile from '../src/components/Crosslangchat/auth/ProfilePage';



const route = createBrowserRouter([
  {
    path: "/",
    element: <HomeContainer />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/texttranslator",
    element: <TextTranslator />,
  },
  {
    path: "/documenttranslator",
    element: <DocumentTranslator />,
  },
  {
    path: "/audiototext",
    element: <AudiotoText />,
  },
  {
    path: "/texttoaudio",
    element: <TextToAudio />,
  },
  {
    path: "/imagetranslator",
    element: <ImageTranslator />,
  },
  {
    path: "/test",
    element: <Test />,
  },
  {
    path: "/profile",
    element: <Profile />,
  },
  
  
])

function App() {
  return (
    <div className="App">
      <RouterProvider router={route} />
    </div>
  );
}

export default App;

// import './App.css';
// import { CssBaseline, Container } from '@mui/material';
// import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
// import { AuthProvider } from '../src/components/Crosslangchat/context/AuthContext';
// import { TranslationProvider } from '../src/components/Crosslangchat/context/TranslationContext';
// import PrivateRoute from '../src/components/Crosslangchat/PrivateRoute';

// // Public components
// import HomeContainer from './components/HomeContainer';
// import LoginPage from "../src/components/Crosslangchat/auth/LoginPage";
// import RegisterPage from "../src/components/Crosslangchat/auth/RegisterPage"
// import TextTranslator from './components/TextTranslator';
// import DocumentTranslator from './components/DocumentTranslator';
// import AudiotoText from './components/AudiotoText';
// import TextToAudio from './components/Texttoaudio';
// import ImageTranslator from './components/ImageTranslator';
// import Test from './components/test';

// // Protected components
// import Profile from './components/Crosslangchat/auth/ProfilePage';
// import RoomJoinForm from '../src/components/Crosslangchat/chat/RoomJoinForm';
// import ChatRoom from '../src/components/Crosslangchat/chat/ChatRoom';

// const router = createBrowserRouter([
//   // { path: "/", element: <Navigate to="/join" /> },
//   {
//         path: "/",
//        element: <HomeContainer />,
//  },
//   // { path: "/", element: <Navigate to="/join" /> },
//   { path: "/login", element: <LoginPage /> },
//   { path: "/register", element: <RegisterPage /> },
//   { path: "/texttranslator", element: <TextTranslator /> },
//   { path: "/documenttranslator", element: <DocumentTranslator /> },
//   { path: "/audiototext", element: <AudiotoText /> },
//   { path: "/texttoaudio", element: <TextToAudio /> },
//   { path: "/imagetranslator", element: <ImageTranslator /> },
//   { path: "/test", element: <Test /> },
//   {
//     path: "/profile",
//     element: (
//       <PrivateRoute>
//         <Profile />
//       </PrivateRoute>
//     ),
//   },
//   {
//     path: "/join",
//     element: (
//       <PrivateRoute>
//         <RoomJoinForm />
//       </PrivateRoute>
//     ),
//   },
//   {
//     path: "/chat",
//     element: (
//       <PrivateRoute>
//         <ChatRoom />
//       </PrivateRoute>
//     ),
//   },
// ]);

// function App() {
//   return (
//     <AuthProvider>
//       <TranslationProvider>
//         <CssBaseline />
//         <Container component="main" maxWidth="lg">
//           <RouterProvider router={router} />
//         </Container>
//       </TranslationProvider>
//     </AuthProvider>
//   );
// }

// export default App;
