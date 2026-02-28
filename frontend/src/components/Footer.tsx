import React from "react";


const Footer = () => (
  <footer className="w-full py-4 bg-gradient-to-r from-orange-200 via-orange-100 to-orange-300 text-gray-700 mt-auto shadow-inner border-t border-orange-300">
    <div className="flex flex-col md:flex-row items-center justify-between max-w-5xl mx-auto px-4 gap-2">
      <div className="flex items-center gap-2 text-orange-600 font-bold text-lg">
        <span role="img" aria-label="logo" className="text-2xl">🍽️</span>
        DATT Team 4 Restaurant
      </div>
      <div className="text-sm italic text-gray-600">"Trải nghiệm ẩm thực tuyệt vời, phục vụ tận tâm!"</div>
      <div className="flex items-center gap-3 text-sm">
        <a href="mailto:support@datt-team4.com" className="hover:text-orange-700 transition-colors">Liên hệ: support@datt-team4.com</a>
        <span className="hidden md:inline">|</span>
        <span>© 2025 DATT Team 4</span>
      </div>
    </div>
  </footer>
);

export default Footer;
