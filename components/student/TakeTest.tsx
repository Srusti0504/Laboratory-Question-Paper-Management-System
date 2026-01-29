import React, { useState, useEffect, useContext } from 'react';
import { Paper, Test, User } from '../../types';
import { AppContext } from '../../contexts/AppContext';

interface TestRunnerProps {
    paper: Paper;
    onTestComplete: () => void;
}

const TestRunner: React.FC<TestRunnerProps> = ({ paper, onTestComplete }) => {
    const { addTest, currentUser } = useContext(AppContext);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<(number | null)[]>(Array(paper.questions.length).fill(null));
    const [timeLeft, setTimeLeft] = useState(paper.questions.length * 60); // 1 minute per question

    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            handleSubmit();
        }
    }, [timeLeft]);

    const handleAnswerSelect = (optionIndex: number) => {
        const newAnswers = [...answers];
        newAnswers[currentQuestionIndex] = optionIndex;
        setAnswers(newAnswers);
    };

    const handleSubmit = () => {
        if (!currentUser) return; 

        let correctAnswers = 0;
        paper.questions.forEach((q, i) => {
            if (q.type === 'MCQ' && q.correctAnswerIndex === answers[i]) {
                correctAnswers++;
            }
        });

        const newTestResult: Test = {
            id: `test-${Date.now()}`,
            paper: paper,
            studentName: currentUser.name,
            studentId: currentUser.id,
            answers: answers,
            score: correctAnswers,
            submittedAt: new Date(),
        };
        addTest(newTestResult);
        onTestComplete();
    };
    
    const currentQuestion = paper.questions[currentQuestionIndex];

    return (
        <div>
            <div className="flex justify-between items-center mb-6 border-b border-brand-primary/20 pb-4">
                <h3 className="text-2xl font-bold text-brand-text font-display">{paper.title}</h3>
                <div className="text-lg font-bold text-red-500">
                    Time Left: {Math.floor(timeLeft / 60)}:{('0' + (timeLeft % 60)).slice(-2)}
                </div>
            </div>
            <div>
                <p className="text-lg font-semibold mb-1 text-brand-text">{`Question ${currentQuestionIndex + 1} of ${paper.questions.length}`}</p>
                <p className="text-lg mb-4 text-brand-text/80">{currentQuestion.text}</p>

                {currentQuestion.type === 'MCQ' ? (
                    <div className="space-y-3">
                        {currentQuestion.options!.map((option, index) => (
                            <label key={index} className={`block p-4 border rounded-lg cursor-pointer transition-colors text-brand-text ${answers[currentQuestionIndex] === index ? 'bg-brand-primary/20 border-brand-secondary' : 'border-brand-primary/20 hover:bg-brand-primary/10'}`}>
                                <input
                                    type="radio"
                                    name={`question-${currentQuestion.id}`}
                                    className="mr-3 accent-brand-primary"
                                    checked={answers[currentQuestionIndex] === index}
                                    onChange={() => handleAnswerSelect(index)}
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                ) : (
                    <textarea 
                        className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-bg/50 text-brand-text"
                        rows={5}
                        placeholder="Type your answer here..."
                    />
                )}
            </div>
            <div className="flex justify-between mt-8">
                <button
                    onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                    disabled={currentQuestionIndex === 0}
                    className="bg-brand-primary/20 text-brand-primary font-bold py-2 px-4 rounded-lg disabled:opacity-50 hover:bg-brand-primary/30"
                >
                    Previous
                </button>
                {currentQuestionIndex === paper.questions.length - 1 ? (
                    <button onClick={handleSubmit} className="bg-green-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-600 shadow-lg hover:shadow-green-500/40">
                        Submit Test
                    </button>
                ) : (
                     <button
                        onClick={() => setCurrentQuestionIndex(prev => Math.min(paper.questions.length - 1, prev + 1))}
                        className="relative group bg-brand-primary text-white font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30"
                    >
                        <span className="relative z-10">Next</span>
                        <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                    </button>
                )}
            </div>
        </div>
    );
};

interface TakeTestProps {
    onViewDetails: (test: Test) => void;
}

const TakeTest: React.FC<TakeTestProps> = ({ onViewDetails }) => {
    const { papers, tests, currentUser } = useContext(AppContext);
    const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
    const [testSubmitted, setTestSubmitted] = useState(false);

    if (!currentUser) return null;

    if (selectedPaper) {
        return <TestRunner 
            paper={selectedPaper} 
            onTestComplete={() => {
                setSelectedPaper(null);
                setTestSubmitted(true);
            }} 
        />;
    }

    if (testSubmitted) {
        const lastTest = tests.filter(t => t.studentId === currentUser.id).slice(-1)[0];
        return (
            <div className="text-center animate-reveal">
                <h2 className="text-3xl font-bold text-brand-text mb-4 font-display">Test Submitted!</h2>
                {lastTest && (
                     <>
                        <p className="text-xl text-brand-text/80">Your score for {lastTest.paper.title}:</p>
                        <p className="text-5xl font-bold text-brand-primary my-4">{lastTest.score} / {lastTest.paper.questions.length}</p>
                     </>
                )}
                 <div className="flex flex-wrap gap-4 justify-center">
                    <button
                        onClick={() => setTestSubmitted(false)}
                         className="relative group bg-brand-primary/50 border border-brand-primary text-brand-text font-bold py-2 px-6 rounded-lg overflow-hidden transition-all duration-300"
                    >
                        <span className="relative z-10">Take Another Test</span>
                        <span className="absolute inset-0 bg-brand-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                    </button>
                    {lastTest && (
                        <button
                            onClick={() => onViewDetails(lastTest)}
                            className="relative group bg-brand-primary text-white font-bold py-2 px-6 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30"
                        >
                            <span className="relative z-10">View Details</span>
                            <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                        </button>
                    )}
                </div>
            </div>
        )
    }

    const studentTestHistory = tests.filter(t => t.studentId === currentUser.id);
    const takenPaperIds = new Set(studentTestHistory.map(t => t.paper.id));
    const availablePapers = papers.filter(p => !takenPaperIds.has(p.id));

    return (
         <div>
            <h3 className="text-2xl font-bold mb-6 text-brand-text font-display">Available Tests</h3>
            <div className="space-y-4">
                {availablePapers.length > 0 ? availablePapers.map(paper => (
                    <div key={paper.id} className="p-4 border border-brand-primary/20 rounded-lg flex justify-between items-center bg-transparent">
                        <div>
                           <h4 className="font-bold text-lg text-brand-text">{paper.title}</h4>
                           <p className="text-sm text-brand-text/80">{paper.questions.length} Questions</p>
                        </div>
                        <button
                            onClick={() => setSelectedPaper(paper)}
                            className="relative group bg-brand-primary text-white font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30"
                        >
                            <span className="relative z-10">Start Test</span>
                            <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                        </button>
                    </div>
                )) : (
                    <p className="text-brand-text/80">No new tests are available at the moment. Please check back later.</p>
                )}
            </div>
        </div>
    )
};


export default TakeTest;