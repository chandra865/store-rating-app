export const validators = {
  name: (v: string) => {
    if (!v) return 'Name is required';
    if (v.length < 20) return 'Name must be at least 20 characters';
    if (v.length > 60) return 'Name must be at most 60 characters';
    return '';
  },
  email: (v: string) => {
    if (!v) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email';
    return '';
  },
  password: (v: string) => {
    if (!v) return 'Password is required';
    if (v.length < 8) return 'Password must be at least 8 characters';
    if (v.length > 16) return 'Password must be at most 16 characters';
    if (!/[A-Z]/.test(v)) return 'Password must contain at least one uppercase letter';
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(v)) return 'Password must contain at least one special character';
    return '';
  },
  address: (v: string) => {
    if (v && v.length > 400) return 'Address must be at most 400 characters';
    return '';
  },
};

export const getErrorMessage = (err: any): string => {
  if (err?.response?.data?.message) {
    const msg = err.response.data.message;
    if (Array.isArray(msg)) return msg.join(', ');
    return msg;
  }
  return 'Something went wrong. Please try again.';
};
