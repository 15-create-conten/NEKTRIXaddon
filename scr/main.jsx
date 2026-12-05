import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './store';
import Layout from './Layout';
import Home from './Home';
import Detail from './Detail';
import Developer from './Developer';
import Dialogs from './Dialogs';
import { Toast } from './components';
import './styles.css';

function App() {
  return <><Routes><Route element={<Layout/>}><Route path="/" element={<Home/>}/><Route path="/browse" element={<Home/>}/><Route path="/category/:category" element={<Home/>}/><Route path="/saved" element={<Home/>}/><Route path="/addon/:slug" element={<Detail/>}/><Route path="/developer" element={<Developer/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes><Dialogs/><Toast/></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><AppProvider><App/></AppProvider></BrowserRouter>);
