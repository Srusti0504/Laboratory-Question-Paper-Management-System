import React, { useState, useContext, useMemo, ChangeEvent } from 'react';
import { Question, Difficulty, Paper, Subject } from '../../types';
import { AppContext } from '../../contexts/AppContext';
import { extractQuestionsFromFile } from '../../services/geminiService';
import { LoadingSpinner } from '../common/Icons';

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = error => reject(error);
    });
};

const QuestionBank: React.FC = () => {
    const { questions, addQuestion, updateQuestion, deleteQuestion, addMultipleQuestions, addPaper, currentUser, subjects } = useContext(AppContext);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
    const [isParsingFile, setIsParsingFile] = useState(false);
    const [parseError, setParseError] = useState('');

    const [manualPaperQuestions, setManualPaperQuestions] = useState<Question[]>([]);
    const [manualPaperTitle, setManualPaperTitle] = useState('');
    const [manualPaperSubjectId, setManualPaperSubjectId] = useState('');

    if (!currentUser) return null;
    const teacherQuestions = questions.filter(q => q.teacherId === currentUser.id);
    const teacherSubjects = subjects.filter(s => s.teacherId === currentUser.id);

    const questionsByTopic = useMemo(() => {
        const grouped: { [topic: string]: Question[] } = {};
        teacherQuestions.forEach(q => {
            if (!grouped[q.topic]) grouped[q.topic] = [];
            grouped[q.topic].push(q);
        });
        return grouped;
    }, [teacherQuestions]);

    const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const subjectForFile = teacherSubjects.find(s => s.syllabusFileName === file.name);
        if (!subjectForFile) {
            alert("Could not find a subject associated with this file name. Please ensure the subject is created first with a matching syllabus file name.");
            e.target.value = ''; // Reset file input
            return;
        }

        setIsParsingFile(true);
        setParseError('');
        try {
            const base64 = await fileToBase64(file);
            const extracted = await extractQuestionsFromFile(base64, file.type, subjectForFile.name);
            addMultipleQuestions(extracted);
            alert(`Successfully extracted ${extracted.length} questions from the file.`);
        } catch (error: any) {
            setParseError(error.message || "Failed to parse the file.");
        } finally {
            setIsParsingFile(false);
            e.target.value = ''; // Reset file input
        }
    };

    const handleSaveManualPaper = () => {
        const subject = teacherSubjects.find(s => s.id === manualPaperSubjectId);
        if (manualPaperQuestions.length > 0 && manualPaperTitle.trim() && subject && currentUser) {
            const paper: Paper = {
                id: `paper-manual-${Date.now()}`,
                title: manualPaperTitle.trim(),
                subjectId: subject.id,
                difficulty: Difficulty.Medium, // Or calculate average
                questions: manualPaperQuestions,
                teacherId: currentUser.id,
            };
            addPaper(paper);
            alert('Manual paper saved successfully!');
            setManualPaperQuestions([]);
            setManualPaperTitle('');
            setManualPaperSubjectId('');
        } else {
            alert('Please select a subject, add questions, and provide a title for your paper.');
        }
    };
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
                <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-brand-text font-display">Question Bank</h3>
                     <div className="flex gap-4">
                         <button
                            onClick={() => document.getElementById('pdf-upload')?.click()}
                            disabled={isParsingFile}
                            className="relative group bg-brand-primary/50 border border-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 flex items-center gap-2 disabled:opacity-50"
                        >
                            {isParsingFile && <LoadingSpinner size="w-4 h-4" />}
                            <span className="relative z-10">{isParsingFile ? 'Parsing...' : 'Upload Assignment PDF/DOC'}</span>
                            <input type="file" id="pdf-upload" className="hidden" onChange={handleFileUpload} accept=".pdf,.doc,.docx" />
                        </button>
                        <button onClick={() => { setEditingQuestion(null); setIsModalOpen(true); }} className="relative group bg-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30">
                            <span className="relative z-10">+ Add New Question</span>
                        </button>
                    </div>
                </div>
                {parseError && <p className="text-red-400 mb-4">{parseError}</p>}
                
                <div className="space-y-6">
                    {/* FIX: Refactored to use Object.keys to avoid type inference issues with Object.entries. */}
                    {Object.keys(questionsByTopic).length > 0 ? Object.keys(questionsByTopic).map(topic => (
                        <div key={topic}>
                            <h4 className="text-lg font-semibold text-brand-secondary mb-2">{topic}</h4>
                            <div className="space-y-4">
                                {questionsByTopic[topic].map(q => (
                                    <div key={q.id} className="p-4 border border-brand-primary/20 rounded-lg bg-brand-bg/30">
                                        <p className="font-semibold text-brand-text">{q.text}</p>
                                        <div className="text-sm mt-2">
                                           <span className={`px-2 py-1 rounded-full text-xs font-medium ${q.difficulty === Difficulty.Easy ? 'bg-green-500/20 text-green-300' : q.difficulty === Difficulty.Medium ? 'bg-yellow-500/20 text-yellow-300' : 'bg-red-500/20 text-red-300'}`}>{q.difficulty}</span>
                                        </div>
                                        <div className="mt-4 flex justify-end space-x-4">
                                            <button onClick={() => setManualPaperQuestions(prev => [...prev, q])} className="text-sm text-green-400 hover:underline">Add to Paper</button>
                                            <button onClick={() => { setEditingQuestion(q); setIsModalOpen(true); }} className="text-sm text-brand-secondary hover:underline">Edit</button>
                                            <button onClick={() => window.confirm('Are you sure?') && deleteQuestion(q.id)} className="text-sm text-red-400 hover:underline">Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )) : <p className="text-brand-text/80 text-center py-8">No questions in the bank. Add one manually or upload a file to get started!</p>}
                </div>
            </div>

            <div className="lg:col-span-1">
                <h3 className="text-2xl font-bold text-brand-text font-display mb-6">Manual Paper Builder</h3>
                <div className="p-4 border border-brand-primary/20 rounded-lg bg-brand-bg/30 space-y-4 sticky top-8">
                    <input type="text" placeholder="Enter Paper Title" value={manualPaperTitle} onChange={(e) => setManualPaperTitle(e.target.value)} className="block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text" />
                    <select value={manualPaperSubjectId} onChange={(e) => setManualPaperSubjectId(e.target.value)} className="block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text">
                        <option value="">-- Select Subject --</option>
                        {teacherSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <div className="space-y-2 max-h-60 overflow-y-auto p-2 bg-brand-bg rounded-md">
                        {manualPaperQuestions.length > 0 ? manualPaperQuestions.map((q, i) => (
                            <div key={q.id} className="text-sm flex justify-between items-center bg-brand-bg/50 p-1 rounded">
                                <span className="text-brand-text/80 truncate pr-2">{i+1}. {q.text}</span>
                                <button onClick={() => setManualPaperQuestions(prev => prev.filter(pq => pq.id !== q.id))} className="text-red-500 hover:text-red-400 font-bold text-lg">&times;</button>
                            </div>
                        )) : <p className="text-sm text-brand-text/70 text-center py-4">Add questions to build your paper.</p>}
                    </div>
                    <button onClick={handleSaveManualPaper} disabled={manualPaperQuestions.length === 0 || !manualPaperTitle.trim() || !manualPaperSubjectId} className="w-full relative group bg-green-600 text-white font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed">
                        Save Manual Paper
                    </button>
                </div>
            </div>

            {isModalOpen && <QuestionModal question={editingQuestion} onSave={(qData, id) => { id ? updateQuestion({ ...qData, id }) : addQuestion(qData); setIsModalOpen(false); }} onClose={() => setIsModalOpen(false)} />}
        </div>
    );
};

const QuestionModal: React.FC<{ question: Question | null; onSave: (question: Omit<Question, 'id'>, id?: string) => void; onClose: () => void; }> = ({ question, onSave, onClose }) => {
    const { currentUser, subjects } = useContext(AppContext);
    const teacherSubjects = subjects.filter(s => s.teacherId === currentUser?.id);
    const [formData, setFormData] = useState({
        text: question?.text || '',
        answerKey: question?.answerKey || '',
        difficulty: question?.difficulty || Difficulty.Medium,
        topic: question?.topic || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser || !formData.topic) {
            alert("Please select a valid topic/subject for the question.");
            return;
        }
        onSave({ ...formData, teacherId: currentUser.id }, question?.id);
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-brand-bg p-8 rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-brand-primary/30">
                <h2 className="text-2xl font-bold mb-6 text-brand-text font-display">{question ? 'Edit Question' : 'Add New Question'}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-brand-text/80">Question Text</label>
                        <textarea name="text" value={formData.text} onChange={handleChange} rows={4} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-brand-text/80">Answer Key / Solution</label>
                        <textarea name="answerKey" value={formData.answerKey} onChange={handleChange} rows={6} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text" required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-sm font-medium text-brand-text/80">Difficulty</label>
                           <select name="difficulty" value={formData.difficulty} onChange={handleChange} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 bg-brand-card text-brand-text">
                               {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
                           </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-brand-text/80">Subject (Topic)</label>
                            <select name="topic" value={formData.topic} onChange={handleChange} className="mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 bg-brand-card text-brand-text" required>
                                <option value="">-- Select Subject --</option>
                                {teacherSubjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-brand-primary/20 text-brand-text font-bold py-2 px-4 rounded-lg hover:bg-brand-primary/40">Cancel</button>
                        <button type="submit" className="relative group bg-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30">
                            <span className="relative z-10">Save Question</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QuestionBank;