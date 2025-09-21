import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { useEffect, type JSX } from 'react';
import { Navigate, useLocation } from 'react-router';
import { refreshToken } from '../reducer';

export default function ProtectedRoute({ children }: { children: JSX.Element }) {
    const dispatch = useDispatch<AppDispatch>();
    const { user, token } = useSelector((state: RootState) => state.auth);
    const location = useLocation();

    useEffect(() => {
        if (!token) {
            dispatch(refreshToken());
        }
    }, [token, dispatch]);

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}