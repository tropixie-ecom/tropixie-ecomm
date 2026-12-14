import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getCustomerToken, setCustomerToken } from '../services/api';

const CustomerContext = createContext(null);

export function CustomerProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  useEffect(() => {
    const token = getCustomerToken();
    if (!token) return;

    apiRequest('/customer/me', { customerAuth: true })
      .then((data) => setCustomer(data))
      .catch(() => {
        setCustomerToken('');
        setCustomer(null);
      });
  }, []);

  function loginCustomer(token, customerData, closeModal = true) {
    if (token) setCustomerToken(token);
    setCustomer(customerData);
    if (closeModal) setIsLoginModalOpen(false);
  }

  function updateCustomerState(customerData) {
    setCustomer(customerData);
  }

  function logoutCustomer() {
    setCustomerToken('');
    setCustomer(null);
  }

  return (
    <CustomerContext.Provider
      value={{
        customer,
        isLoggedIn: Boolean(customer),
        isLoginModalOpen,
        setIsLoginModalOpen,
        loginCustomer,
        updateCustomerState,
        logoutCustomer,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) throw new Error('useCustomer must be used inside CustomerProvider');
  return ctx;
}
