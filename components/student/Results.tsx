import React, { useContext } from 'react';
import { AppContext } from '../../contexts/AppContext';
import { User, Test } from '../../types';

interface ResultsProps {
    onViewDetails: (test: Test) => void;
}

const Results: React.FC<ResultsProps> = ({ onViewDetails }) => {
    const { tests, currentUser } = useContext(AppContext);
    
    if (!currentUser) return null;

    const studentResults = tests.filter(test => test.studentId === currentUser.id);

    return (
        <div>
            <h3 className="text-2xl font-bold mb-6 text-brand-text font-display">My Results</h3>
            {studentResults.length > 0 ? (
                 <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="bg-brand-primary/10">
                            <tr>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Test Title</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Score</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Date Taken</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-brand-text/90">
                            {studentResults.map(result => (
                                <tr key={result.id} className="border-b border-brand-primary/10 hover:bg-brand-primary/5">
                                    <td className="text-left py-3 px-4">{result.paper.title}</td>
                                    <td className="text-left py-3 px-4 font-semibold">{`${result.score} / ${result.paper.questions.length}`}</td>
                                    <td className="text-left py-3 px-4">{result.submittedAt.toLocaleDateString()}</td>
                                    <td className="text-left py-3 px-4">
                                        <button onClick={() => onViewDetails(result)} className="text-brand-primary hover:underline font-semibold">View Details</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-brand-text/80">You have not completed any tests yet.</p>
            )}
        </div>
    );
};

export default Results;