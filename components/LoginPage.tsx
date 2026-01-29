import React, { useState } from 'react';
import { Page, Role } from '../types';

interface LoginPageProps {
    role: Role;
    onLogin: (val1: string, val2: string) => boolean;
    navigate: (page: Page) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ role, onLogin, navigate }) => {
    const [field1, setField1] = useState(''); // Email or Name
    const [field2, setField2] = useState(''); // Password or USN
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!field1 || !field2) {
            setError('Please fill in all fields.');
            return;
        }
        
        const success = onLogin(field1, field2);

        if (!success) {
            setError('Invalid credentials. Please try again.');
        } else {
            setError('');
        }
    };

    const registrationPage = Page.TeacherRegister; // Only teachers can register now
    const homePage = Page.Home;

    return (
        <div className="flex items-center justify-center min-h-screen bg-transparent p-4">
            <div className={`w-full max-w-md p-8 space-y-8 bg-brand-card/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl`}>
                <div className="text-center">
                    <h2 className={`text-3xl font-bold text-brand-text font-display`}>
                        {role === Role.Teacher ? 'Faculty Station' : 'Student Station'}
                    </h2>
                    <p className={`mt-2 text-brand-text/80`}>Welcome back! Please enter your details.</p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md -space-y-px">
                        <div>
                            <input
                                id={role === Role.Student ? "name" : "email-address"}
                                name={role === Role.Student ? "name" : "email"}
                                type={role === Role.Student ? "text" : "email"}
                                required
                                className={`appearance-none rounded-t-md relative block w-full px-3 py-3 border border-brand-primary/30 placeholder-gray-500/80 bg-brand-bg/50 text-brand-text focus:outline-none focus:ring-brand-primary focus:border-transparent focus:z-10 sm:text-sm`}
                                placeholder={role === Role.Student ? "Full Name" : "Email address"}
                                value={field1}
                                onChange={(e) => setField1(e.target.value)}
                            />
                        </div>
                        <div>
                            <input
                                id={role === Role.Student ? "usn" : "password"}
                                name={role === Role.Student ? "usn" : "password"}
                                type={role === Role.Student ? "text" : "password"}
                                required
                                className={`appearance-none rounded-b-md relative block w-full px-3 py-3 border border-brand-primary/30 placeholder-gray-500/80 bg-brand-bg/50 text-brand-text focus:outline-none focus:ring-brand-primary focus:border-transparent focus:z-10 sm:text-sm`}
                                placeholder={role === Role.Student ? "USN (e.g., 2BA23IS100)" : "Password"}
                                value={field2}
                                onChange={(e) => setField2(e.target.value)}
                            />
                        </div>
                    </div>
                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                    <div>
                        <button
                            type="submit"
                            className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary transition-all duration-300 shadow-lg shadow-brand-primary/30`}
                        >
                            Sign in
                        </button>
                    </div>
                </form>
                <div className="text-sm text-center">
                    {role === Role.Teacher && (
                         <a href="#" onClick={(e) => { e.preventDefault(); navigate(registrationPage); }} className={`font-medium text-brand-secondary hover:text-brand-primary`}>
                            Don't have an account? Sign up
                        </a>
                    )}
                </div>
                <div className="text-sm text-center">
                    <a href="#" onClick={(e) => { e.preventDefault(); navigate(homePage); }} className={`font-medium text-brand-text/80 hover:text-white`}>
                        &larr; Back to Home
                    </a>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
