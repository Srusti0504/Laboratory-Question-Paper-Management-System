import React, { useState, useContext, useMemo } from 'react';
import { Subject } from '../../types';
import { AppContext } from '../../contexts/AppContext';
import { LoadingSpinner } from '../common/Icons';
import { summarizeSyllabus } from '../../services/geminiService';

const ManageSubjects: React.FC = () => {
    const { subjects, currentUser, addSubject } = useContext(AppContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
    const [selectedSemesterFilter, setSelectedSemesterFilter] = useState<string>('all');

    const teacherSubjects = subjects.filter(s => s.teacherId === currentUser?.id);

    const availableSemesters = useMemo(() => {
        // Fix: Explicitly convert semester values to numbers for sorting to prevent type errors.
        const semesters = new Set(teacherSubjects.map(s => s.semester));
        return Array.from(semesters).sort((a, b) => Number(a) - Number(b));
    }, [teacherSubjects]);

    const filteredSubjects = useMemo(() => {
        if (selectedSemesterFilter === 'all') {
            return teacherSubjects;
        }
        const semesterNumber = parseInt(selectedSemesterFilter, 10);
        return teacherSubjects.filter(subject => subject.semester === semesterNumber);
    }, [teacherSubjects, selectedSemesterFilter]);


    const openModal = (subject: Subject | null = null) => {
        setEditingSubject(subject);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingSubject(null);
    };

    const handleSave = (subjectData: Omit<Subject, 'id' | 'teacherId'>) => {
        if (editingSubject) {
            // NOTE: A full implementation would require an `updateSubject` function in context.
            // This is a placeholder for the editing logic.
            console.log("Editing subject (not implemented in context):", { ...subjectData, id: editingSubject.id });
             alert("Subject updated successfully! (UI Mock)");
        } else {
            addSubject(subjectData);
        }
        closeModal();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-4 justify-between items-center">
                <h3 className="text-2xl font-bold text-brand-text font-display">Manage Subjects</h3>
                <div className="flex items-center gap-4">
                     <label htmlFor="semester-filter" className="text-sm font-medium text-brand-text/80">Filter:</label>
                    <select
                        id="semester-filter"
                        value={selectedSemesterFilter}
                        onChange={(e) => setSelectedSemesterFilter(e.target.value)}
                        className="bg-brand-card text-brand-text border border-brand-primary/30 rounded-md py-1 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    >
                        <option value="all">All Semesters</option>
                        {availableSemesters.map(semester => (
                            <option key={semester} value={semester}>{`Semester ${semester}`}</option>
                        ))}
                    </select>
                    <button
                        onClick={() => openModal()}
                        className="relative group bg-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30"
                    >
                        <span className="relative z-10">+ Add Subject</span>
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto bg-brand-bg/30 border border-brand-primary/20 rounded-lg">
                <table className="min-w-full">
                    <thead className="bg-brand-primary/10">
                        <tr>
                            <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Subject Name</th>
                            <th className="text-center py-3 px-4 uppercase font-semibold text-sm text-brand-text">Semester</th>
                            <th className="text-left py-3 px-4 uppercase font-semibold text-sm text-brand-text">Syllabus</th>
                            <th className="text-right py-3 px-4 uppercase font-semibold text-sm text-brand-text">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-brand-text/90">
                        {filteredSubjects.length > 0 ? filteredSubjects.map(subject => (
                            <tr key={subject.id} className="border-b border-brand-primary/10 last:border-b-0 hover:bg-brand-primary/5">
                                <td className="py-3 px-4 font-semibold">{subject.name}</td>
                                <td className="py-3 px-4 text-center">{subject.semester}</td>
                                <td className="py-3 px-4 text-sm max-w-xs">
                                    {subject.syllabusFileName ? (
                                         <span className="font-mono p-1 bg-brand-bg/50 rounded text-xs">{subject.syllabusFileName}</span>
                                    ) : (
                                        <p className="truncate text-brand-text/80">{subject.syllabus || "N/A"}</p>
                                    )}
                                </td>
                                <td className="py-3 px-4 text-right">
                                    <button onClick={() => openModal(subject)} className="text-brand-secondary hover:underline font-semibold p-1">
                                        Edit
                                    </button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={4} className="text-center py-8 text-brand-text/80">
                                    {teacherSubjects.length > 0 ? "No subjects found for the selected semester." : "No subjects created yet. Add a subject to get started."}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && <SubjectModal subject={editingSubject} onSave={handleSave} onClose={closeModal} />}
        </div>
    );
};

const SubjectModal: React.FC<{ subject: Subject | null; onSave: (data: Omit<Subject, 'id' | 'teacherId'>) => void; onClose: () => void; }> = ({ subject, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        name: subject?.name || '',
        syllabus: subject?.syllabus || '',
        semester: subject?.semester || 1,
    });
    const [syllabusFile, setSyllabusFile] = useState<File | null>(null);
    const [isSummarizing, setIsSummarizing] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSyllabusFile(e.target.files[0]);
            // Clear manual text when a file is selected
            setFormData(prev => ({ ...prev, syllabus: '' }));
        }
    };

    const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        // Clear file when manual text is entered
        if (name === 'syllabus' && value) {
            setSyllabusFile(null);
        }
        setFormData(prev => ({ ...prev, [name]: name === 'semester' ? parseInt(value, 10) || 1 : value }));
    };

    const handleSummarize = async () => {
        if (!formData.syllabus) return;
        setIsSummarizing(true);
        try {
            const summary = await summarizeSyllabus(formData.syllabus);
            setFormData(prev => ({ ...prev, syllabus: summary }));
        } catch (error) {
            console.error("Failed to summarize syllabus:", error);
            alert("Sorry, the AI summary could not be generated at this time.");
        } finally {
            setIsSummarizing(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(formData.name && (formData.syllabus || syllabusFile) && formData.semester > 0) {
            onSave({ 
                name: formData.name,
                semester: formData.semester,
                syllabus: formData.syllabus,
                syllabusFileName: syllabusFile?.name || subject?.syllabusFileName || ''
            });
        } else {
            alert('Please fill in the subject name, semester, and provide a syllabus (either by text or file).');
        }
    };
    
    const inputClasses = "block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text";

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex justify-center items-start p-4 sm:p-8 pt-16 sm:pt-24 pb-16" onClick={onClose}>
            <div 
                className="bg-brand-bg rounded-lg shadow-2xl w-full max-w-2xl border border-brand-primary/30 transform transition-all animate-slide-in"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className="p-6 border-b border-brand-primary/20">
                    <h2 className="text-2xl font-bold text-brand-text font-display">{subject ? 'Edit Subject' : 'Add New Subject'}</h2>
                </div>

                {/* Modal Body with scrolling */}
                <div className="p-6 max-h-[60vh] overflow-y-auto">
                    <form id="subject-form" onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="subject-name" className="block text-sm font-medium text-brand-text/80 mb-1">Subject Name</label>
                            <input id="subject-name" name="name" value={formData.name} onChange={handleTextChange} className={inputClasses} required />
                        </div>
                        <div>
                            <label htmlFor="semester" className="block text-sm font-medium text-brand-text/80 mb-1">Semester</label>
                            <input id="semester" type="number" name="semester" value={formData.semester} onChange={handleTextChange} min="1" max="8" className={inputClasses} required />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-brand-text/80 mb-2">Upload Syllabus File</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-brand-primary/30 border-dashed rounded-md">
                                <div className="space-y-1 text-center">
                                    <svg className="mx-auto h-12 w-12 text-brand-text/60" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <div className="flex text-sm text-brand-text/70">
                                    <label htmlFor="file-upload" className="relative cursor-pointer bg-brand-bg rounded-md font-medium text-brand-secondary hover:text-brand-primary focus-within:outline-none">
                                        <span>Upload a file</span>
                                        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.doc,.docx" />
                                    </label>
                                    <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-brand-text/60">PDF, DOC, DOCX up to 10MB</p>
                                    {(syllabusFile || subject?.syllabusFileName) && !formData.syllabus && <p className="text-sm font-semibold text-green-400 pt-2">File: {syllabusFile?.name || subject?.syllabusFileName}</p>}
                                </div>
                            </div>
                        </div>

                        <div className="relative">
                           <div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-brand-primary/30"></div></div>
                           <div className="relative flex justify-center"><span className="px-2 bg-brand-bg text-sm text-brand-text/80">OR</span></div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label htmlFor="syllabus" className="block text-sm font-medium text-brand-text/80">Enter Syllabus Manually</label>
                                <button
                                    type="button"
                                    onClick={handleSummarize}
                                    disabled={!formData.syllabus || isSummarizing}
                                    className="text-xs font-semibold text-brand-secondary hover:text-brand-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 p-1 rounded-md hover:bg-brand-primary/10 transition-colors"
                                >
                                    {isSummarizing ? (<><LoadingSpinner size="w-4 h-4" /><span>Summarizing...</span></>) : ('Summarize with AI ✨')}
                                </button>
                            </div>
                            <textarea id="syllabus" name="syllabus" value={formData.syllabus} onChange={handleTextChange} rows={8} className={inputClasses} placeholder="Paste or type syllabus details here..." />
                        </div>
                    </form>
                </div>

                {/* Modal Footer */}
                <div className="p-4 sm:p-6 flex justify-end space-x-4 bg-brand-bg rounded-b-lg border-t border-brand-primary/20">
                    <button type="button" onClick={onClose} className="bg-brand-primary/20 text-brand-text font-bold py-2 px-4 rounded-lg hover:bg-brand-primary/40">Cancel</button>
                    <button type="submit" form="subject-form" className="relative group bg-brand-primary text-brand-text font-bold py-2 px-4 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30">
                        <span className="relative z-10">Save Subject</span>
                        <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ManageSubjects;
