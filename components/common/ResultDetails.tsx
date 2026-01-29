import React, { useState, useContext } from 'react';
import { Test } from '../../types';
import { gradeStudentAnswer } from '../../services/geminiService';
import { AppContext } from '../../contexts/AppContext';
import { LoadingSpinner } from './Icons';

interface ResultDetailsProps {
    test: Test;
    onBack: () => void;
}

const ResultDetails: React.FC<ResultDetailsProps> = ({ test, onBack }) => {
    const { updateTest } = useContext(AppContext);
    const [score, setScore] = useState<number | undefined>(test.score);
    const [feedback, setFeedback] = useState(test.teacherFeedback || '');
    const [isGradingWithAI, setIsGradingWithAI] = useState(false);

    const handleDownload = () => {
        let content = `Submission Review: ${test.paper.title}\n`;
        content += `Student: ${test.studentName}\n`;
        content += `Date: ${test.submittedAt.toLocaleString()}\n`;
        content += `Grade: ${score !== undefined ? `${score} / 10` : 'Not Graded'}\n`;
        content += `Feedback: ${feedback || 'No feedback provided.'}\n`;
        content += "========================================\n\n";

        if (test.selectedQuestion) {
            content += `Assigned Question:\n${test.selectedQuestion.text}\n\n`;
            content += "------------------------------------\n\n";
            content += `Student's Answer:\n${test.studentAnswer || "No answer submitted."}\n\n`;
            content += "------------------------------------\n\n";
            content += `Official Answer Key:\n${test.selectedQuestion.answerKey}\n`;
        } else {
            content += "No specific question was recorded for this submission. This may be an older test format.";
        }
        
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Submission_${test.studentName.replace(/\s/g, '_')}_${test.paper.title.replace(/\s/g, '_')}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };
    
    const handleAIGrade = async () => {
        if (!test.selectedQuestion || !test.studentAnswer) return;
        setIsGradingWithAI(true);
        try {
            const result = await gradeStudentAnswer(
                test.selectedQuestion.text,
                test.selectedQuestion.answerKey,
                test.studentAnswer
            );
            setScore(result.score);
            setFeedback(result.feedback);
        } catch (error) {
            console.error(error);
            alert("Failed to get AI-powered grade. Please try again.");
        } finally {
            setIsGradingWithAI(false);
        }
    };

    const handleSaveGrade = () => {
        const updatedTest: Test = {
            ...test,
            score: score,
            teacherFeedback: feedback,
        };
        updateTest(updatedTest);
        alert("Grade saved successfully!");
        onBack(); // Go back to the list after saving
    };

    return (
        <div className="animate-reveal">
            <div className="flex justify-between items-start mb-6 border-b border-brand-primary/20 pb-4">
                <div>
                    <h3 className="text-2xl font-bold text-brand-text font-display">{test.paper.title}</h3>
                    <p className='text-brand-text/80'>Student: {test.studentName}</p>
                    <p className='text-brand-text/80'>Taken on: {test.submittedAt.toLocaleString()}</p>
                </div>
                <div className="text-right">
                     <p className="text-lg font-semibold text-brand-text">
                         {test.score !== undefined ? `Score: ${test.score} / 10` : 'Awaiting Grade'}
                     </p>
                </div>
            </div>

            <div className="space-y-6">
                {test.selectedQuestion ? (
                    <div className="border border-brand-primary/20 rounded-lg p-6 bg-brand-bg/30 space-y-6">
                        <div>
                            <p className="font-semibold text-brand-secondary text-lg">Assigned Question</p>
                            <p className="text-brand-text mt-2 whitespace-pre-wrap">{test.selectedQuestion.text}</p>
                        </div>
                        <div className="border-t border-brand-primary/10 pt-4">
                            <p className="font-semibold text-brand-secondary text-lg">Student's Submitted Answer</p>
                            <pre className="text-sm text-brand-text/90 mt-2 whitespace-pre-wrap font-mono p-4 bg-brand-bg/50 rounded-md">{test.studentAnswer || "Not Answered"}</pre>
                        </div>
                        <div className="border-t border-brand-primary/10 pt-4">
                            <p className="font-semibold text-brand-secondary text-lg">Official Answer Key</p>
                             <pre className="text-sm text-brand-text/90 mt-2 whitespace-pre-wrap font-mono p-4 bg-brand-bg/50 rounded-md">{test.selectedQuestion.answerKey}</pre>
                        </div>
                    </div>
                ) : (
                     <div className="text-center p-8 text-brand-text/80">
                        <p>This appears to be an older test format. Detailed answer review is not available.</p>
                     </div>
                )}
            </div>

            {test.selectedQuestion && (
                <div className="mt-8 border-t border-brand-primary/20 pt-6">
                    <h4 className="text-xl font-bold text-brand-secondary mb-4">Grading & Feedback</h4>
                    <div className="p-6 bg-brand-bg/50 rounded-lg border border-brand-primary/10 space-y-4">
                        <div className="flex items-center gap-4">
                            <label htmlFor="score" className="text-lg font-semibold text-brand-text">Score:</label>
                            <input
                                id="score"
                                type="number"
                                min="0"
                                max="10"
                                value={score === undefined ? '' : score}
                                onChange={(e) => setScore(e.target.value ? parseFloat(e.target.value) : undefined)}
                                className="w-24 border border-brand-primary/30 rounded-md shadow-sm py-1 px-2 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text"
                            />
                            <span className="text-brand-text/80">/ 10</span>
                        </div>
                        <div>
                            <label htmlFor="feedback" className="block text-lg font-semibold text-brand-text mb-2">Feedback:</label>
                            <textarea
                                id="feedback"
                                rows={5}
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                className="w-full p-2 border border-brand-primary/30 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text"
                                placeholder="Provide constructive feedback for the student..."
                            />
                        </div>
                        <div className="flex justify-end items-center gap-4 pt-2">
                            <button
                                onClick={handleAIGrade}
                                disabled={isGradingWithAI}
                                className="relative group bg-brand-primary/50 border border-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {isGradingWithAI && <LoadingSpinner size="w-4 h-4" />}
                                <span className="relative z-10">Grade with AI ✨</span>
                                <span className="absolute inset-0 bg-brand-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                            </button>
                            <button
                                onClick={handleSaveGrade}
                                className="bg-green-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-600 shadow-lg hover:shadow-green-500/40"
                            >
                                Save Grade
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            <div className="mt-8 flex flex-wrap gap-4 justify-end">
                <button onClick={onBack} className="font-bold py-2 px-6 rounded-lg transition duration-300 bg-brand-primary/20 text-brand-text hover:bg-brand-primary/40">
                    &larr; Back to Results
                </button>
                <button onClick={handleDownload} className="relative group font-bold py-2 px-6 rounded-lg overflow-hidden transition-all duration-300 shadow-lg bg-brand-primary text-brand-text hover:bg-brand-secondary shadow-brand-primary/30">
                    <span className="relative z-10">Download Submission</span>
                    <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                </button>
            </div>
        </div>
    );
};

export default ResultDetails;