
import { createContext, useContext } from 'react';

// Create the authentication context
export const AuthContext = createContext(null);

// Access authentication data
export const useAuth = () => useContext(AuthContext);
