import { useContext } from 'react';
import { ToastCtx } from './ToastContext';

export const useToast = () => useContext(ToastCtx);