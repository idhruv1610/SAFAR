import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
const Layout = ({ children }) => {
    return (<div className="min-h-screen flex flex-col bg-amber-50/30 text-stone-900 font-sans antialiased selection:bg-orange-500 selection:text-white">
      <Navbar />
      <main className="flex-1 w-full">
        {children}
      </main>
      <Footer />
    </div>);
};
export default Layout;
