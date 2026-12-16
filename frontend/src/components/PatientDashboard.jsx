import React, { useState } from 'react';
import Sidebar from './patient/Sidebar';
import Header from './patient/Header';
import { usePersistentTab } from '../hooks/usePersistentTab';
import OverviewView from './patient/OverviewView';
import PreviousNotificationsView from './patient/PreviousNotificationsView';
import ExerciseTargetsView from './patient/ExerciseTargetsView';
import SessionLogsView from './patient/SessionLogsView';
import AppointmentsView from './patient/AppointmentsView';
import ProfileBaselineView from './patient/ProfileBaselineView';
import DashboardView from './DashboardView';
import NotificationToast from './NotificationToast';

const VALID_TABS = ['overview', 'telemetry', 'exercises', 'sessions', 'appointments', 'profile', 'notifications'];

export default function PatientDashboard({ user, onLogout }) {
  const [activeNav, setActiveNav, clearActiveTab] = usePersistentTab('overview', VALID_TABS);
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'info', title: 'System Notice' });

  const notify = (message, type = 'info', title = 'System Notice') => setToast({ message, type, title });
  const clearToast = () => setToast(prev => ({ ...prev, message: '' }));

  const handleOpenTelemetryTab = () => setActiveNav('telemetry');

  const handleLogout = () => {
    clearActiveTab();
    localStorage.removeItem('rehava_user');
    localStorage.clear();
    if (onLogout) onLogout();
  };

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] text-slate-800 flex font-sans antialiased selection:bg-pink-100 selection:text-pink-700">
      <NotificationToast message={toast.message} type={toast.type} title={toast.title} onClose={clearToast} />

      <Sidebar
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        onLaunchLiveTelemetry={handleOpenTelemetryTab}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeNav={activeNav}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onOpenAIInsights={() => notify('AI Gait Kinematics insight engine is computing...', 'info', 'Insights Processing')}
          onViewPreviousNotifications={() => setActiveNav('notifications')}
        />

        <main className="p-8 max-w-[1500px] w-full mx-auto flex-1 flex flex-col">
          {activeNav === 'overview' && (
            <OverviewView
              user={user}
              onNavigate={setActiveNav}
              onLaunchLiveTelemetry={handleOpenTelemetryTab}
            />
          )}

          {activeNav === 'notifications' && (
            <PreviousNotificationsView onBackToOverview={() => setActiveNav('overview')} />
          )}

          {activeNav === 'telemetry' && <DashboardView />}

          {activeNav === 'exercises' && <ExerciseTargetsView />}
          {activeNav === 'sessions' && <SessionLogsView onLaunchLiveTelemetry={handleOpenTelemetryTab} />}
          {activeNav === 'appointments' && <AppointmentsView user={user} />}
          {activeNav === 'profile' && <ProfileBaselineView user={user} />}
        </main>
      </div>
    </div>
  );
}