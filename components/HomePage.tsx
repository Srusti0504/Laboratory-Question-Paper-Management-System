import React from 'react';
import { Page } from '../types';

interface HomePageProps {
    navigate: (page: Page) => void;
}

const HomePage: React.FC<HomePageProps> = ({ navigate }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-transparent p-4">
            <header className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center">
                <h1 className="text-xl font-display font-bold text-brand-text">AI Based Lab QMS</h1>
                <nav className="space-x-6">
                    <button onClick={() => navigate(Page.About)} className="text-brand-text/80 hover:text-brand-text transition-colors">About</button>
                    <button onClick={() => navigate(Page.Contact)} className="text-brand-text/80 hover:text-brand-text transition-colors">Contact</button>
                </nav>
            </header>

            <main className="text-center">
                <h2 className="text-5xl md:text-7xl font-extrabold text-brand-text mb-4 font-display animate-reveal">
                    The Future of Education is Here.
                </h2>
                <p className="text-lg text-brand-text/80 max-w-2xl mx-auto mb-10 animate-reveal [animation-delay:200ms]">
                    Welcome to the AI Based Laboratory Question Paper Management system, an intelligent ecosystem for educators and learners powered by next-generation AI.
                </p>
                <div className="flex flex-col md:flex-row gap-6 justify-center animate-reveal [animation-delay:400ms]">
                    <button
                        onClick={() => navigate(Page.TeacherLogin)}
                        className="relative group bg-brand-primary text-brand-text font-bold py-3 px-8 rounded-lg overflow-hidden transition-all duration-300 transform hover:scale-105 shadow-lg shadow-brand-primary/30"
                    >
                        <span className="relative z-10">Faculty Station</span>
                        <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                    </button>
                    <button
                        onClick={() => navigate(Page.StudentLogin)}
                        className="relative group bg-brand-primary text-white font-bold py-3 px-8 rounded-lg overflow-hidden transition-all duration-300 transform hover:scale-105 shadow-lg shadow-brand-primary/30"
                    >
                        <span className="relative z-10">Student Station</span>
                         <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                    </button>
                </div>
            </main>

            <footer className="absolute bottom-0 left-0 right-0 p-6 text-center text-brand-text/70">
                <p>&copy; 2025 Tech Triad. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default HomePage;