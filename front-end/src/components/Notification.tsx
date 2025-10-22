import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { clearError } from '../store/slices/authSlice';
import Snackbar from './shared/Snackbar';

const Notification: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { error } = useSelector((state: RootState) => state.auth);

    const handleClose = () => {
        dispatch(clearError());
    };

    if (!error) return null;

    return (
        <Snackbar
            message={error}
            type="error"
            open={!!error}
            onClose={handleClose}
            duration={5000}
        />
    );
};

export default Notification;
