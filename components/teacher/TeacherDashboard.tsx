import React, { useState } from 'react';
import { Role, User, Test, Paper } from '../../types';
import DashboardLayout from '../common/DashboardLayout';
import { HomeIcon, BookOpenIcon, DocumentAddIcon, ChatIcon, LogoutIcon, ChartBarIcon, UserIcon, CogIcon, BeakerIcon } from '../common/Icons';
import TeacherDashboardHome from './TeacherDashboardHome';
import QuestionBank from './QuestionBank';
import GeneratePaper from './GeneratePaper';
import Chatbot from '../common/Chatbot';
import TeacherResults from './TeacherResults';
import Profile from '../common/Profile';
import Settings from '../common/Settings';
import ResultDetails from '../common/ResultDetails';
import PaperDetails from './PaperDetails';
import ManageSubjects from './ManageSubjects';

interface TeacherDashboardProps {
    user: User;
    onLogout: () => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ user, onLogout }) => {
    const [activeView, setActiveView] = useState('home');
    const [viewingResult, setViewingResult] = useState<Test | null>(null);
    const [viewingPaper, setViewingPaper] = useState<Paper | null>(null);

    const handleSetActiveView = (view: string) => {
        setViewingResult(null);
        setViewingPaper(null);
        setActiveView(view);
    };

    const navItems = [
        { label: 'Dashboard', icon: <HomeIcon />, view: 'home' },
        { label: 'Manage Subjects', icon: <BeakerIcon />, view: 'manageSubjects' },
        { label: 'Question Bank', icon: <BookOpenIcon />, view: 'questionBank' },
        { label: 'Generate Paper', icon: <DocumentAddIcon />, view: 'generatePaper' },
        { label: 'Student Results', icon: <ChartBarIcon />, view: 'studentResults' },
        { label: 'AI Assistant', icon: <ChatIcon />, view: 'aiAssistant' },
        { label: 'Profile', icon: <UserIcon />, view: 'profile' },
        { label: 'Settings', icon: <CogIcon />, view: 'settings' },
        { label: 'Logout', icon: <LogoutIcon />, view: 'logout' },
    ];

    const renderContent = () => {
        switch (activeView) {
            case 'home':
                return <TeacherDashboardHome setActiveView={handleSetActiveView} />;
            case 'manageSubjects':
                return <ManageSubjects />;
            case 'questionBank':
                return <QuestionBank />;
            case 'generatePaper':
                return viewingPaper ?
                    <PaperDetails paper={viewingPaper} onBack={() => setViewingPaper(null)} /> :
                    <GeneratePaper onViewDetails={setViewingPaper} />;
            case 'studentResults':
                return viewingResult ?
                    <ResultDetails test={viewingResult} onBack={() => setViewingResult(null)} /> :
                    <TeacherResults onViewDetails={setViewingResult} />;
            case 'aiAssistant':
                return <Chatbot role={Role.Teacher} />;
            case 'profile':
                return <Profile />;
            case 'settings':
                return <Settings />;
            default:
                return <TeacherDashboardHome setActiveView={handleSetActiveView} />;
        }
    };

    return (
        <DashboardLayout
            user={user}
            onLogout={onLogout}
            navItems={navItems}
            activeView={activeView}
            setActiveView={handleSetActiveView}
        >
            <div className="bg-brand-card/70 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-6 animate-slide-in">
                {renderContent()}
            </div>
        </DashboardLayout>
    );
};

export default TeacherDashboard;