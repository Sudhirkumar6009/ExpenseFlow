'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

export function useNewsletter() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const subscribe = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage('Please enter a valid email address');
      setIsSuccess(false);
      return;
    }

    setIsLoading(true);
    setMessage(null);
    
    try {
      const response = await api.subscribeNewsletter(email);
      setMessage(response.message);
      setIsSuccess(response.success);
      if (response.success) {
        setEmail('');
      }
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Subscription failed. Please try again.');
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setEmail('');
    setMessage(null);
    setIsSuccess(false);
  };

  return {
    email,
    setEmail,
    isLoading,
    message,
    isSuccess,
    subscribe,
    reset,
  };
}
