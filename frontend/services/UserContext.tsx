import React, { createContext, useState, useContext } from "react";

interface UserContextType {
  studentID: string | null;
  setStudentID: (id: string | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [studentID, setStudentID] = useState<string | null>(null);

  return (
    <UserContext.Provider value={{ studentID, setStudentID }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
