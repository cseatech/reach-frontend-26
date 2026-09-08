import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
const PublicRoute = ({ children }) => {
    const auth = useAuth();
    if (!auth.isInitialized) {
        return null;
    }
    // If user is already authenticated, redirect to home
    if (auth.isAuthenticated && auth.user) {
        return _jsx(Navigate, { to: "/", replace: true });
    }
    return _jsx(_Fragment, { children: children });
};
export default PublicRoute;
