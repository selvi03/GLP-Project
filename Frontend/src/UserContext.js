import React, { createContext, useState } from "react";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [userName, setUserName] = useState(null);
  const [role, setRole] = useState(null);

  return (
    <UserContext.Provider value={{ userName, role, setUserName, setRole }}>
      {children}
    </UserContext.Provider>
  );
};
