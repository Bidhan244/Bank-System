import { useState } from "react";
import "./App.css";
import Signup from "./pages/Signup/Signup";
import { Routes, Route } from "react-router";
import Home from "./pages/Home/Home";
import MainLayout from "./provider/MainLayout";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<h1>Login Page</h1>} />
      <Route path="/signup" element={<Signup />} />

      <Route path = '/'element = {<MainLayout /> }>
          <Route index element = {<Home /> } />
      </Route>
    </Routes>
  );
}

export default App;
