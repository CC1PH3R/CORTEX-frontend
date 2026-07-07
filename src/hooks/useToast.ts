import toast, { type ToastOptions, type Renderable } from 'react-hot-toast';

interface ToastMessages {
  loading?: string;
  success?: string;
  error?: string;
}

export default function useToast() {
  const success = (message: string, options: ToastOptions = {}) => {
    return toast.success(message, {
      duration: 3000,
      position: 'top-right',
      ...options
    });
  };

  const error = (message: string, options: ToastOptions = {}) => {
    return toast.error(message, {
      duration: 4000,
      position: 'top-right',
      ...options
    });
  };

  const loading = (message: string, options: ToastOptions = {}) => {
    return toast.loading(message, {
      position: 'top-right',
      ...options
    });
  };

  const promise = <T,>(asyncFn: Promise<T>, messages: ToastMessages = {}, options: ToastOptions = {}) => {
    return toast.promise(
      asyncFn,
      {
        loading: messages.loading || 'Loading...',
        success: messages.success || 'Success!',
        error: messages.error || 'An error occurred'
      },
      {
        position: 'top-right',
        ...options
      }
    );
  };

  const dismiss = (toastId?: string) => {
    if (toastId) {
      toast.dismiss(toastId);
    } else {
      toast.dismiss();
    }
  };

  const custom = (component: Renderable, options: ToastOptions = {}) => {
    return toast.custom(component, {
      position: 'top-right',
      ...options
    });
  };

  const notify = (message: string, options: ToastOptions = {}) => {
    return toast(message, {
      duration: 4000,
      position: 'top-right',
      ...options,
    });
  };

  return {
    success,
    error,
    loading,
    promise,
    dismiss,
    custom,
    notify,
  };
}
