import React, { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';
import { BookOpenIcon, DocumentAddIcon, PencilAltIcon, ChartBarIcon } from '../common/Icons';
import { Question } from '../../types';

interface TeacherDashboardHomeProps {
    setActiveView: (view: string) => void;
}

const TeacherDashboardHome: React.FC<TeacherDashboardHomeProps> = ({ setActiveView }) => {
    const { papers, tests, questions, currentUser } = useContext(AppContext);

    if (!currentUser) return null;

    // Filter data for the current teacher
    const teacherQuestions = questions.filter(q => q.teacherId === currentUser.id);
    const teacherPapers = papers.filter(p => p.teacherId === currentUser.id);
    const teacherPaperIds = new Set(teacherPapers.map(p => p.id));
    const teacherTests = tests.filter(t => teacherPaperIds.has(t.paper.id));
    
    // --- Logic for recent activity ---
    const latestPaper = teacherPapers.length > 0 ? teacherPapers[teacherPapers.length - 1] : null;
    const latestTest = teacherTests.length > 0 ? [...teacherTests].sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime())[0] : null;


    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-brand-primary font-display">Faculty Dashboard</h2>
                <p className="mt-2 text-lg text-brand-text/80">Welcome to your command center, {currentUser.name}.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="p-6 flex items-center space-x-4">
                    <div className="bg-brand-primary/20 p-3 rounded-full text-brand-secondary">
                        <BookOpenIcon className="w-7 h-7" />
                    </div>
                    <div>
                        <p className="text-sm text-brand-text/80">Total Questions in Bank</p>
                        <p className="text-2xl font-bold text-brand-text">{teacherQuestions.length}</p>
                    </div>
                </div>
                <div className="p-6 flex items-center space-x-4">
                    <div className="bg-brand-primary/20 p-3 rounded-full text-brand-secondary">
                        <DocumentAddIcon className="w-7 h-7" />
                    </div>
                    <div>
                        <p className="text-sm text-brand-text/80">Papers Created</p>
                        <p className="text-2xl font-bold text-brand-text">{teacherPapers.length}</p>
                    </div>
                </div>
                <div className="p-6 flex items-center space-x-4">
                    <div className="bg-brand-primary/20 p-3 rounded-full text-brand-secondary">
                        <PencilAltIcon className="w-7 h-7" />
                    </div>
                    <div>
                        <p className="text-sm text-brand-text/80">Total Tests Taken</p>
                        <p className="text-2xl font-bold text-brand-text">{teacherTests.length}</p>
                    </div>
                </div>
            </div>

            {/* Activity & Actions Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Manage Papers Card */}
                <div className="p-6 flex flex-col justify-between">
                    <div>
                        <h3 className="text-xl font-bold mb-4 text-brand-secondary font-display">Manage Papers</h3>
                        <div className="mb-4 min-h-[3rem]">
                            {latestPaper ? (
                                <p className="text-brand-text/80">
                                    Latest: <span className="font-bold text-brand-text">{latestPaper.title}</span>
                                </p>
                            ) : (
                                <p className="text-brand-text/70">Create your first paper to get started.</p>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-4 mt-2">
                        <button
                            onClick={() => setActiveView('generatePaper')}
                            className="relative group bg-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30"
                        >
                            <span className="relative z-10">Create New Paper</span>
                            <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                        </button>
                    </div>
                </div>

                {/* Student Progress Card */}
                <div className="p-6 flex flex-col justify-between">
                    <div>
                        <h3 className="text-xl font-bold mb-4 text-brand-secondary font-display">Student Progress</h3>
                        <div className="mb-4 min-h-[3rem]">
                            {latestTest ? (
                                <p className="text-brand-text/80">
                                    Latest submission from <span className="font-bold text-brand-text">{latestTest.studentName}</span> on <span className="font-semibold text-brand-text">{latestTest.paper.title}</span>.
                                    {latestTest.score !== undefined ? (
                                        <> Score: <span className="text-lg font-bold text-brand-secondary">{latestTest.score} / 10</span></>
                                    ) : (
                                        <span className="text-base font-semibold text-yellow-400"> Not Graded</span>
                                    )}
                                </p>
                            ) : (
                                <p className="text-brand-text/70">No students have submitted a test for your papers yet.</p>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-4 mt-2">
                        <button
                            onClick={() => setActiveView('studentResults')}
                            className="relative group bg-brand-primary/50 border border-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                <ChartBarIcon className="w-5 h-5" />
                                View All Results
                            </span>
                            <span className="absolute inset-0 bg-brand-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboardHome;