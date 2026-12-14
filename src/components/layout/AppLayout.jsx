// Render the current application page.
import { Outlet } from 'react-router-dom';
function AppLayout() {
    return (<div className="app-shell">
        <Outlet />
    </div>);
}
export default AppLayout;
