/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, canRoleAccessScreen, useAppStore } from './store/useAppStore';
import { Toast } from './components/Toast';
import { AuthScreen } from './screens/AuthScreen';
import { OwnerDashboardScreen } from './screens/OwnerDashboardScreen';
import { OwnerMenuScreen } from './screens/OwnerMenuScreen';
import { QrCodeScreen } from './screens/QrCodeScreen';
import { CashierOrdersScreen } from './screens/CashierOrdersScreen';
import { OwnerReportsScreen } from './screens/OwnerReportsScreen';
import { StaffHubScreen } from './screens/StaffHubScreen';
import { WaiterOrdersScreen } from './screens/WaiterOrdersScreen';
import { CustomerMenuScreen } from './screens/CustomerMenuScreen';

function WorkspaceShell() {
  const { state, activeScreen } = useAppStore();
  const role = state.signedInUser?.role;

  const renderScreen = () => {
    if (!canRoleAccessScreen(role, activeScreen)) {
      if (role === 'Cashier') return <CashierOrdersScreen />;
      if (role === 'Waiter') return <WaiterOrdersScreen />;
      return <AuthScreen />;
    }

    switch (activeScreen) {
      case 'auth':
        return <AuthScreen />;
      case 'owner-dashboard':
        return <OwnerDashboardScreen />;
      case 'owner-menu':
        return <OwnerMenuScreen />;
      case 'owner-qr':
        return <QrCodeScreen />;
      case 'cashier-orders':
        return <CashierOrdersScreen />;
      case 'owner-reports':
        return <OwnerReportsScreen />;
      case 'owner-staff':
        return <StaffHubScreen />;
      case 'waiter-orders':
        return <WaiterOrdersScreen />;
      case 'customer-menu':
        return <CustomerMenuScreen />;
      default:
        return <AuthScreen />;
    }
  };

  return (
    <div className="min-h-screen w-full bg-dark-surface flex flex-col items-center">
      <div
        className="w-full max-w-md min-h-screen flex flex-col bg-dark-surface sm:border-x sm:border-dark-outline-variant/60 relative"
        style={{ contain: 'layout' }}
      >
        {renderScreen()}
      </div>
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <WorkspaceShell />
    </AppProvider>
  );
}
