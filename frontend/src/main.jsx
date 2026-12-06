import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import './index.css'
import App from './App.jsx'
import Admin from './Admin.jsx'
import Login from './Login.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import ProviderRegister from "./ProviderRegister";


console.log("SERVICESPOT ROUTER LOADED");

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route
        path="/provider-register"
        element={<ProviderRegister />}
       />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)