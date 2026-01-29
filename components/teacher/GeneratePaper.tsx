import React, { useState, useContext, useMemo } from 'react';
import { generateQuestions } from '../../services/geminiService';
import { Question, Difficulty, Paper, Subject } from '../../types';
import { LoadingSpinner } from '../common/Icons';
import { AppContext } from '../../contexts/AppContext';

interface GeneratePaperProps {
    onViewDetails: (paper: Paper) => void;
}

const GeneratePaper: React.FC<GeneratePaperProps> = ({ onViewDetails }) => {
    const { addPaper, papers, currentUser, subjects } = useContext(AppContext);
    const [selectedSubjectId, setSelectedSubjectId] = useState('');
    const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Medium);
    const [count, setCount] = useState(3);
    const [generatedQuestions, setGeneratedQuestions] = useState<Omit<Question, 'id'>[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const teacherSubjects = useMemo(() => subjects.filter(s => s.teacherId === currentUser?.id), [subjects, currentUser]);
    const selectedSubject = useMemo(() => subjects.find(s => s.id === selectedSubjectId), [subjects, selectedSubjectId]);

    const teacherSubjectsBySemester = useMemo(() => {
        const grouped: { [semester: number]: Subject[] } = {};
        teacherSubjects.forEach(subject => {
            if (!grouped[subject.semester]) {
                grouped[subject.semester] = [];
            }
            grouped[subject.semester].push(subject);
        });
        return grouped;
    }, [teacherSubjects]);

    const handleGenerate = async () => {
        if (!selectedSubject) {
            setError('Please select a subject.');
            return;
        }
        setError('');
        setIsLoading(true);
        setGeneratedQuestions([]);
        try {
            const questions = await generateQuestions(count, selectedSubject.name, selectedSubject.syllabus, difficulty);
            setGeneratedQuestions(questions);
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSavePaper = () => {
        if (generatedQuestions.length > 0 && currentUser && selectedSubject) {
            const paper: Paper = {
                id: `paper-${Date.now()}`,
                title: `${selectedSubject.name} Lab Exam (${difficulty})`,
                subjectId: selectedSubject.id,
                difficulty,
                questions: generatedQuestions.map((q, i) => ({...q, id: `q-${Date.now()}-${i}`})),
                teacherId: currentUser.id,
            };
            addPaper(paper);
            alert('Paper saved successfully and is now available for students.');
            setGeneratedQuestions([]);
            setSelectedSubjectId('');
        }
    };

    const handleDownloadPaper = () => {
        if (generatedQuestions.length === 0 || !selectedSubject) return;
    
        const paperTitle = `Lab Question Paper - ${selectedSubject.name}`;
        let fileContent = `${paperTitle}\n`;
        fileContent += `Difficulty: ${difficulty}\n`;
        fileContent += "====================================\n\n";
    
        generatedQuestions.forEach((q, index) => {
            fileContent += `Q${index + 1}: ${q.text}\n`;
            fileContent += `\nAnswer Key: ${q.answerKey}\n\n`;
            fileContent += "------------------------------------\n\n";
        });
    
        const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${paperTitle.replace(/[\s,]+/g, '_')}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const teacherPapers = currentUser ? papers.filter(p => p.teacherId === currentUser.id) : [];

    const inputClasses = "mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text";

    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-2xl font-bold mb-6 text-brand-text font-display">AI Lab Practical Generator</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-brand-text/80">Subject</label>
                        <select value={selectedSubjectId} onChange={(e) => setSelectedSubjectId(e.target.value)} className={inputClasses}>
                            <option value="">-- Select a Subject --</option>
                            {Object.keys(teacherSubjectsBySemester).sort((a,b) => Number(a) - Number(b)).map(semester => (
                                <optgroup key={semester} label={`Semester ${semester}`}>
                                    {teacherSubjectsBySemester[Number(semester)].map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                        {selectedSubject && (
                            <div className="mt-2 p-3 bg-brand-bg/30 rounded-md border border-brand-primary/10">
                                <p className="text-sm font-semibold text-brand-secondary">Syllabus:</p>
                                <p className="text-sm text-brand-text/80 mt-1 whitespace-pre-wrap">{selectedSubject.syllabus}</p>
                            </div>
                        )}
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-brand-text/80">Difficulty</label>
                        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} className={inputClasses}>
                            {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text/80">Number of Questions</label>
                        <input type="number" value={count} onChange={(e) => setCount(Math.max(1, parseInt(e.target.value, 10)))} min="1" max="10" className={inputClasses} />
                    </div>
                     <div className="flex justify-end">
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading || !selectedSubjectId}
                            className="w-full relative group bg-brand-primary text-brand-text font-bold py-2 px-6 rounded-lg overflow-hidden transition-all duration-300 flex items-center justify-center disabled:bg-gray-500 disabled:cursor-not-allowed shadow-lg shadow-brand-primary/30"
                        >
                            {isLoading && <LoadingSpinner />}
                            <span className={`relative z-10 ${isLoading ? 'ml-2' : ''}`}>Generate Paper</span>
                            <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                        </button>
                    </div>
                </div>
                {error && <p className="text-red-400 text-sm mt-4">{error}</p>}
            </div>

            {generatedQuestions.length > 0 && (
                <div className="mt-8">
                    <h3 className="text-2xl font-bold mb-6 text-brand-text font-display">Generated Questions</h3>
                    <div className="space-y-6">
                        {generatedQuestions.map((q, index) => (
                             <div key={index} className="border-b border-brand-primary/20 pb-4 last:border-b-0">
                                <p className="font-semibold text-brand-text">{`${index + 1}. ${q.text}`}</p>
                                <div className="mt-2 p-3 bg-brand-bg/50 rounded-md">
                                    <p className="text-sm font-semibold text-brand-secondary">Answer Key:</p>
                                    <p className="text-sm text-brand-text/80 mt-1 whitespace-pre-wrap font-mono">{q.answerKey}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                     <div className="mt-8 flex flex-wrap gap-4 justify-end">
                        <button onClick={handleDownloadPaper} className="bg-brand-primary/20 text-brand-text font-bold py-2 px-6 rounded-lg hover:bg-brand-primary/40 transition duration-300">
                            Download Paper
                        </button>
                        <button onClick={handleSavePaper} className="bg-green-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-600 transition-all duration-300 shadow-lg hover:shadow-green-500/40">
                            Save Paper
                        </button>
                    </div>
                </div>
            )}

            <div className="mt-8">
                <h3 className="text-2xl font-bold mb-6 text-brand-text font-display">My Saved Papers</h3>
                <div className="space-y-4">
                    {teacherPapers.length > 0 ? teacherPapers.map(paper => (
                        <div key={paper.id} className="p-4 border border-brand-primary/20 rounded-lg flex justify-between items-center bg-brand-bg/30">
                            <div>
                                <h4 className="font-bold text-lg text-brand-text">{paper.title}</h4>
                                <div className="text-sm text-brand-text/80 mt-1">
                                    <span>{paper.questions.length} Questions</span>
                                    <span className="mx-2">|</span>
                                    <span>Subject: {subjects.find(s => s.id === paper.subjectId)?.name}</span>
                                </div>
                            </div>
                            <button onClick={() => onViewDetails(paper)} className="text-sm text-brand-secondary hover:underline">View Details</button>
                        </div>
                    )) : (
                        <p className="text-brand-text/80">No papers have been saved yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GeneratePaper;