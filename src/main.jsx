import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // <--- Shu qatorni qo'shing
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter> {/* <--- App'ni BrowserRouter ichiga o'rang */}
      <App />
    </BrowserRouter>
  </React.StrictMode>
)