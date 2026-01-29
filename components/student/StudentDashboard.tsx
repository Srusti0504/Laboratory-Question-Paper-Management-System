import React, { useState } from 'react';
import { User, Student } from '../../types';
import DashboardLayout from '../common/DashboardLayout';
import { PencilAltIcon, UserIcon, LogoutIcon } from '../common/Icons';
import Profile from '../common/Profile';
import StudentTestPortal from './StudentTestPortal';

interface StudentDashboardProps {
    user: Student;
    onLogout: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onLogout }) => {
    const [activeView, setActiveView] = useState('testPortal');

    const navItems = [
        { label: 'Test Portal', icon: <PencilAltIcon />, view: 'testPortal' },
        { label: 'Profile', icon: <UserIcon />, view: 'profile' },
        { label: 'Logout', icon: <LogoutIcon />, view: 'logout' },
    ];

    const renderContent = () => {
        switch (activeView) {
            case 'testPortal':
                return <StudentTestPortal />;
            case 'profile':
                return <Profile />;
            default:
                return <StudentTestPortal />;
        }
    };

    return (
        <DashboardLayout
            user={user}
            onLogout={onLogout}
            navItems={navItems}
            activeView={activeView}
            setActiveView={setActiveView}
        >
             <div className="bg-brand-card/70 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-6 animate-slide-in min-h-[calc(100vh-11rem)]">
                {renderContent()}
            </div>
        </DashboardLayout>
    );
};

export default StudentDashboard;
