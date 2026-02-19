import toast from 'react-hot-toast';

export default function useToast() {
  const success = (message, options = {}) => {
    return toast.success(message, {
      duration: 3000,
      position: 'top-right',
      ...options
    });
  };

  const error = (message, options = {}) => {
    return toast.error(message, {
      duration: 4000,
      position: 'top-right',
      ...options
    });
  };

  const loading = (message, options = {}) => {
    return toast.loading(message, {
      position: 'top-right',
      ...options
    });
  };

  const promise = (asyncFn, messages = {}, options = {}) => {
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

  const dismiss = (toastId) => {
    if (toastId) {
      toast.dismiss(toastId);
    } else {
      toast.dismiss();
    }
  };

  const custom = (component, options = {}) => {
    return toast.custom(component, {
      position: 'top-right',
      ...options
    });
  };

  return {
    success,
    error,
    loading,
    promise,
    dismiss,
    custom
  };
}
