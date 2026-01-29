// Fix: Complete the component, which was truncated, and add the missing default export.
import React from 'react';
import { Page } from '../types';

interface AboutPageProps {
    navigate: (page: Page) => void;
}

const AboutPage: React.FC<AboutPageProps> = ({ navigate }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-transparent p-6">
            <div className="max-w-4xl mx-auto bg-brand-card/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-10 text-center">
                <h1 className="text-4xl font-extrabold text-brand-text mb-6 font-display">About LabQMS</h1>
                <p className="text-lg text-brand-text/80 mb-4">
                    The AI Based Laboratory Question Paper Management System (LabQMS) is a revolutionary platform designed to streamline the educational process for both teachers and students.
                </p>
                <p className="text-lg text-brand-text/80 mb-4">
                    Powered by cutting-edge AI, our system allows educators to effortlessly generate diverse and challenging question papers, manage a comprehensive question bank, and track student performance with detailed analytics.
                </p>
                <p className="text-lg text-brand-text/80 mb-8">
                    For students, LabQMS offers an interactive and engaging way to learn, take tests, and receive instant feedback. Our AI study buddy is always available to help clarify concepts and prepare for exams, making learning more personalized and effective.
                </p>
                <button
                    onClick={() => navigate(Page.Home)}
                    className="relative group bg-brand-primary text-brand-text font-bold py-3 px-8 rounded-lg overflow-hidden transition-all duration-300 transform hover:scale-105 shadow-lg shadow-brand-primary/30"
                >
                    <span className="relative z-10">&larr; Back to Home</span>
                    <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                </button>
            </div>
        </div>
    );
};

export default AboutPage;
