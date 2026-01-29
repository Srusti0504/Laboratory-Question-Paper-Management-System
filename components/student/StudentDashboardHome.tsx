import React, { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';
import { User, Test } from '../../types';

interface StudentDashboardHomeProps {
    setActiveView: (view: string) => void;
    onViewDetails: (test: Test) => void;
}

const StudentDashboardHome: React.FC<StudentDashboardHomeProps> = ({ setActiveView, onViewDetails }) => {
    const { papers, tests, currentUser } = useContext(AppContext);

    if (!currentUser) return null;

    // Filter tests for the current student
    const myTests = tests.filter(test => test.studentId === currentUser.id);

    const latestTest = myTests.length > 0
        ? [...myTests].sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime())[0]
        : null;

    const takenPaperIds = new Set(myTests.map(test => test.paper.id));
    const upcomingPapers = papers.filter(paper => !takenPaperIds.has(paper.id));
    const nextTest = upcomingPapers.length > 0 ? upcomingPapers[0] : null;

    const progressByTopic: { [topic: string]: { totalScore: number; totalPossible: number; count: number } } = {};
    myTests.forEach(test => {
        const topic = test.paper.topic;
        if (!progressByTopic[topic]) {
            progressByTopic[topic] = { totalScore: 0, totalPossible: 0, count: 0 };
        }
        progressByTopic[topic].totalScore += test.score;
        progressByTopic[topic].totalPossible += test.paper.questions.length;
        progressByTopic[topic].count += 1;
    });
    const topics = Object.keys(progressByTopic);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-brand-primary font-display">Student Dashboard</h2>
                <p className="mt-2 text-lg text-brand-text/80">Welcome, {currentUser.name}! Ready to ace your next lab test?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Upcoming Test Card */}
                <div className="p-6">
                    <h3 className="text-xl font-bold mb-4 text-brand-secondary font-display">Upcoming Test</h3>
                    {nextTest ? (
                        <>
                            <p className="text-brand-text/80">
                                <span className="font-bold text-brand-text">{nextTest.title}</span>
                                <br />
                                {nextTest.questions.length} questions
                            </p>
                            <button onClick={() => setActiveView('takeTest')} className="relative group mt-4 bg-brand-primary text-white font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30">
                                <span className="relative z-10">Go to Tests</span>
                                <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                            </button>
                        </>
                    ) : (
                        <p className="text-brand-text/70">No new tests available. Great job!</p>
                    )}
                </div>

                {/* Recent Score Card */}
                <div className="p-6">
                    <h3 className="text-xl font-bold mb-4 text-brand-secondary font-display">Recent Score</h3>
                    {latestTest ? (
                        <>
                            <p className="text-brand-text/80">
                                <span className="font-bold text-brand-text">{latestTest.paper.title}</span>
                                <br />
                                Score: <span className="text-2xl font-bold text-green-400">{latestTest.score}/{latestTest.paper.questions.length}</span>
                            </p>
                            <button onClick={() => onViewDetails(latestTest)} className="mt-4 text-brand-primary font-semibold hover:underline">
                                View Details
                            </button>
                        </>
                    ) : (
                        <p className="text-brand-text/70">You haven't completed any tests yet.</p>
                    )}
                </div>
            </div>

            <div className="p-6">
                <h3 className="text-xl font-bold mb-4 text-brand-secondary font-display">Study Progress</h3>
                {topics.length > 0 ? (
                    <div className="space-y-4">
                        {topics.map(topic => {
                            const data = progressByTopic[topic];
                            const percentage = data.totalPossible > 0 ? Math.round((data.totalScore / data.totalPossible) * 100) : 0;
                            return (
                                <div key={topic}>
                                    <div className="flex justify-between mb-1">
                                        <span className="text-base font-medium text-brand-text capitalize">{topic}</span>
                                        <span className="text-sm font-medium text-brand-text">{percentage}%</span>
                                    </div>
                                    <div className="w-full bg-black/10 rounded-full h-2.5">
                                        <div className="bg-brand-primary h-2.5 rounded-full" style={{ width: `${percentage}%` }}></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-brand-text/70">Start taking tests to see your progress here!</p>
                )}
            </div>
        </div>
    );
};

export default StudentDashboardHome;