import React from 'react'
import { createRoot } from 'react-dom/client'
import { Router } from './router'
import App from './App'
import { Store } from './store'
import './index.css'

createRoot(document.getElementById('root')).render(
  <Router>
    <Store>
      <App />
    </Store>
  </Router>
)
