import React, { useState, useCallback, useContext } from 'react';
import { Page, Role, Student } from './types';
import HomePage from './components/HomePage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import StudentDashboard from './components/student/StudentDashboard';
import AboutPage from './components/AboutPage';
import ContactPage from './components/ContactPage';
import { AppContext } from './contexts/AppContext';

const App: React.FC = () => {
    // Page state for navigating public pages
    const [page, setPage] = useState<Page>(Page.Home);
    const { currentUser, login, register, logout } = useContext(AppContext);

    const navigate = useCallback((page: Page) => {
        setPage(page);
    }, []);

    const handleLogin = (val1: string, val2: string): boolean => {
        const success = login(val1, val2);
        if (success) {
            // No need to navigate, context change will trigger re-render to the correct dashboard
            return true;
        }
        return false;
    };

    const handleRegister = (name: string, email: string, password: string, role: Role): { success: boolean, error?: string } => {
        try {
            // The register function in the context now also handles setting the current user (logging in)
            register(name, email, password, role);
            return { success: true };
        } catch (error) {
            console.error(error);
            return { success: false, error: error instanceof Error ? error.message : "Registration failed." };
        }
    };
    
    // New handler for logout to also reset the page state to home
    const handleLogout = () => {
        logout(); // From context: sets currentUser to null
        setPage(Page.Home); // Resets the public page to Home
    };

    const renderPage = () => {
        if (currentUser) {
            switch(currentUser.role) {
                case Role.Teacher:
                    return <TeacherDashboard user={currentUser} onLogout={handleLogout} />;
                case Role.Student:
                    return <StudentDashboard user={currentUser as Student} onLogout={handleLogout} />;
            }
        }

        switch (page) {
            case Page.Home:
                return <HomePage navigate={navigate} />;
            case Page.About:
                return <AboutPage navigate={navigate} />;
            case Page.Contact:
                return <ContactPage navigate={navigate} />;
            case Page.TeacherLogin:
                return <LoginPage role={Role.Teacher} onLogin={handleLogin} navigate={navigate} />;
            case Page.StudentLogin:
                return <LoginPage role={Role.Student} onLogin={handleLogin} navigate={navigate} />;
            case Page.TeacherRegister:
                return <RegisterPage role={Role.Teacher} onRegister={handleRegister} navigate={navigate} />;
            // StudentRegister case is removed
            default:
                return <HomePage navigate={navigate} />;
        }
    };

    return (
        <div className="min-h-screen text-brand-text font-sans">
            {renderPage()}
        </div>
    );
};

export default App;
