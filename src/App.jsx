// Wrap the application with its data providers.
import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';
import { AuthProvider } from './context/AuthContext.jsx';
import { AppDataProvider } from './context/AppDataContext.jsx';
function App() {
    return <AuthProvider>
        <AppDataProvider>
            <RouterProvider router={router} />
        </AppDataProvider>
    </AuthProvider>;
}
export default App;
