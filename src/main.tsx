import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './main.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Home from './pages/Home';
import Join from './pages/Join';
import Login from './pages/Login';
import Group from './pages/study/Group';
import MyStudy from './pages/study/MyStudy';
import NewStudy from './pages/study/NewStudy';
import Search from './pages/study/Search';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <div className="main">
          <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/home" element={<Home />} />
              <Route path="/join" element={<Join />} />
              <Route path="/login" element={<Login />} />
              <Route path="/study/group/:id" element={<Group />} />
              <Route path="/study/my-study" element={<MyStudy />} />
              <Route path="/study/new-study" element={<NewStudy />} />
              <Route path="/study/search" element={<Search />} />
            </Routes>
          <Footer />
        </div>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
);