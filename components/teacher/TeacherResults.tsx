import React, { useContext, useState } from 'react';
import { AppContext } from '../../contexts/AppContext';
import { Test } from '../../types';
import { gradeStudentAnswer } from '../../services/geminiService';
import { LoadingSpinner } from '../common/Icons';

interface TeacherResultsProps {
    onViewDetails: (test: Test) => void;
}

const TeacherResults: React.FC<TeacherResultsProps> = ({ onViewDetails }) => {
    const { tests, papers, currentUser, updateTest } = useContext(AppContext);
    const [gradingTestId, setGradingTestId] = useState<string | null>(null);

    if (!currentUser) return null;

    const teacherPaperIds = new Set(papers.filter(p => p.teacherId === currentUser.id).map(p => p.id));
    const teacherVisibleTests = tests.filter(t => teacherPaperIds.has(t.paper.id));
    
    const handleAIGrade = async (test: Test) => {
        if (!test.selectedQuestion || !test.studentAnswer) {
            alert("This submission cannot be graded by AI as it's incomplete.");
            return;
        }
        setGradingTestId(test.id);
        try {
            const result = await gradeStudentAnswer(test.selectedQuestion.text, test.selectedQuestion.answerKey, test.studentAnswer);
            const updatedTest: Test = { ...test, score: result.score, teacherFeedback: result.feedback };
            updateTest(updatedTest);
        } catch (error) {
            console.error(error);
            alert("Failed to grade with AI. Please try again.");
        } finally {
            setGradingTestId(null);
        }
    };

    return (
        <div>
            <h3 className="text-2xl font-bold mb-6 text-brand-text font-display">Student Results</h3>
            {teacherVisibleTests.length > 0 ? (
                 <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-brand-primary/20">
                            <tr>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Student Name</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Test Title</th>
                                <th className="text-center py-3 px-4 uppercase font-semibold text-sm text-brand-text">Score</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Date Submitted</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-brand-text/90">
                            {teacherVisibleTests.map(result => (
                                <tr key={result.id} className="border-b border-brand-primary/10 hover:bg-brand-primary/10">
                                    <td className="text-left py-3 px-4 font-semibold">{result.studentName}</td>
                                    <td className="text-left py-3 px-4">{result.paper.title}</td>
                                    <td className="text-center py-3 px-4 font-semibold">
                                        {result.score !== undefined ? `${result.score} / 10` : 'Not Graded'}
                                    </td>
                                    <td className="text-left py-3 px-4">{result.submittedAt.toLocaleDateString()}</td>
                                    <td className="text-left py-3 px-4 flex items-center gap-4">
                                        <button onClick={() => onViewDetails(result)} className="text-brand-secondary hover:underline font-semibold">View Submission</button>
                                        {result.score === undefined && (
                                            <button 
                                                onClick={() => handleAIGrade(result)} 
                                                disabled={gradingTestId === result.id}
                                                className="text-sm font-semibold text-brand-primary hover:underline disabled:opacity-50 flex items-center gap-1"
                                            >
                                                {gradingTestId === result.id ? (
                                                    <><LoadingSpinner size="w-4 h-4" /> Grading...</>
                                                ) : 'AI Grade ✨'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-brand-text/80">No students have completed any of your tests yet.</p>
            )}
        </div>
    );
};

export default TeacherResults;