import React, { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

interface SearchContextType {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  currentSection: string;
  setCurrentSection: (section: string) => void;
}

export const SearchContext = createContext<SearchContextType | undefined>(
  undefined
);

export const SearchProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation();

  // Map URL → section (đồng bộ với AdminSidebar)
  const sectionMap: Record<string, string> = {
    "/admin/menu": "menu",
    "/admin/quanlydanhmuc": "danhmuc",
    "/admin/orders": "donhang",
    "/admin/quanlybanan": "banan",
    "/admin/staff": "staff",
    "/admin/thongke": "thongke",
  };

  const getSectionFromPath = (path: string) => {
    const found = Object.keys(sectionMap).find((key) => path.startsWith(key));
    return found ? sectionMap[found] : "khac";
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [currentSection, setCurrentSection] = useState(
    getSectionFromPath(location.pathname)
  );

  useEffect(() => {
    const newSection = getSectionFromPath(location.pathname);
    setCurrentSection(newSection);
    setSearchQuery(""); // reset tìm kiếm khi đổi section
  }, [location.pathname]);

  return (
    <SearchContext.Provider
      value={{ searchQuery, setSearchQuery, currentSection, setCurrentSection }}
    >
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) throw new Error("useSearch phải dùng trong SearchProvider");
  return context;
};
