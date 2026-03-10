import React from 'react';
import { useNavigate } from 'react-router-dom';
import SacredFrame from '../components/SacredFrame';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-20">
      <SacredFrame className="bg-[#1A0303]/95 border-[#C5A059]/30 p-12 max-w-xl w-full text-center shadow-2xl backdrop-blur-3xl">
        <p className="label-sacred text-[#C5A059] text-[0.6rem] tracking-[0.3em] uppercase mb-4">404</p>
        <h1 className="h1-sacred text-4xl text-[#F5F0E1] mb-4">Page Not Found</h1>
        <p className="body-sacred text-[#E6D5B8]/75 mb-8">
          The page you requested does not exist or has moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => navigate('/')} className="cta-gold px-8 py-4 text-[0.7rem] uppercase tracking-widest">
            Go Home
          </button>
          <button onClick={() => navigate('/catalog')} className="cta-outline-gold px-8 py-4 text-[0.7rem]">
            Browse Catalog
          </button>
        </div>
      </SacredFrame>
    </div>
  );
};

export default NotFoundPage;
