import React, { useContext } from 'react';
import { Paper } from '../../types';
import { AppContext } from '../../contexts/AppContext';

interface PaperDetailsProps {
    paper: Paper;
    onBack: () => void;
}

const PaperDetails: React.FC<PaperDetailsProps> = ({ paper, onBack }) => {
    const { subjects } = useContext(AppContext);
    const subjectName = subjects.find(s => s.id === paper.subjectId)?.name || 'Unknown Subject';
    
    return (
        <div className="animate-reveal">
            <div className="flex justify-between items-start mb-6 border-b border-brand-primary/20 pb-4">
                <div>
                    <h3 className="text-2xl font-bold text-brand-text font-display">{paper.title}</h3>
                    <p className='text-brand-text/80'>Subject: {subjectName}</p>
                    <p className='text-brand-text/80'>Difficulty: {paper.difficulty}</p>
                    <p className='text-brand-text/80'>{paper.questions.length} Questions</p>
                </div>
            </div>

            <div className="space-y-6">
                {paper.questions.map((q, index) => (
                    <div key={q.id} className="border border-brand-primary/20 rounded-lg p-4 bg-brand-bg/30">
                        <p className="font-semibold text-brand-text">{`${index + 1}. ${q.text}`}</p>
                        <div className="mt-2 p-3 bg-brand-bg/50 rounded-md">
                            <p className="text-sm font-semibold text-brand-secondary">Answer Key:</p>
                            <p className="text-sm text-brand-text/80 mt-1 whitespace-pre-wrap font-mono">{q.answerKey}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex justify-end">
                <button onClick={onBack} className="font-bold py-2 px-6 rounded-lg transition duration-300 bg-brand-primary/20 text-brand-text hover:bg-brand-primary/40">
                    &larr; Back to Papers
                </button>
            </div>
        </div>
    );
};

export default PaperDetails;