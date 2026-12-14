
import { createContext, useContext } from 'react';

// Create the application data context
export const AppDataContext = createContext(null);

// Access application data
export const useAppData = () => useContext(AppDataContext);
