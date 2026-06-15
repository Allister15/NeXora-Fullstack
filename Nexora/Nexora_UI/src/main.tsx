import React from "react"

import ReactDOM from "react-dom/client"

import {
  BrowserRouter,
} from "react-router-dom"

import { Toaster } from "sonner"

import App from "./App"

import "./index.css"

import {
  ThemeProvider,
} from "./context/ThemeContext"

ReactDOM.createRoot(
  document.getElementById("root")!
).render(

  <React.StrictMode>

    <ThemeProvider>

      <BrowserRouter>

        <App />

        {/* Global toast host — required for toast.success/error calls
            (OTP, password reset, etc.) to actually appear on screen. */}
        <Toaster
          position="top-center"
          richColors
          closeButton
        />

      </BrowserRouter>

    </ThemeProvider>

  </React.StrictMode>
)