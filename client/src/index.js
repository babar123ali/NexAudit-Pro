import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { GoogleOAuthProvider } from '@react-oauth/google'; // 🌟 VIP FIX: Import zaroori hai

const root = ReactDOM.createRoot(document.getElementById('root'));

// 🌟 VIP FIX: Provider ko andar wrap karna hai
root.render(
  <GoogleOAuthProvider clientId="288859607664-iggr1695e0e0jdjratlrq4a75gtamm0g.apps.googleusercontent.com">
    <React.StrictMode>
      <App />
    </React.StrictMode>
  </GoogleOAuthProvider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();