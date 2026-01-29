import React, { useState, useContext, useMemo } from 'react';
import { AppContext } from '../../contexts/AppContext';
import { Paper, Question, Test, Subject } from '../../types';

const StudentTestPortal: React.FC = () => {
    const { papers, subjects, currentUser, addTest, studentSelectedSemester, setStudentSelectedSemester } = useContext(AppContext);

    // 'semester_selection' | 'subject_selection' | 'paper_view' | 'test_taking' | 'submitted'
    const [stage, setStage] = useState(studentSelectedSemester ? 'subject_selection' : 'semester_selection');
    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
    const [currentPaper, setCurrentPaper] = useState<Paper | null>(null);
    const [assignedQuestion, setAssignedQuestion] = useState<Question | null>(null);
    const [studentAnswer, setStudentAnswer] = useState('');

    const availableSemesters = useMemo(() => {
        const subjectIdsWithPapers = new Set(papers.map(p => p.subjectId));
        const semestersWithPapers = subjects
            .filter(s => subjectIdsWithPapers.has(s.id))
            .map(s => s.semester);
        // Fix: Explicitly convert semester values to numbers for sorting to prevent type errors.
        return [...new Set(semestersWithPapers)].sort((a, b) => Number(a) - Number(b));
    }, [papers, subjects]);
    
    const availableSubjects = useMemo(() => {
        if (!studentSelectedSemester) return [];
        const subjectIdsWithPapers = new Set(papers.map(p => p.subjectId));
        return subjects.filter(s => 
            s.semester === studentSelectedSemester && subjectIdsWithPapers.has(s.id)
        );
    }, [papers, subjects, studentSelectedSemester]);

    const handleSemesterSelect = (semester: number) => {
        setStudentSelectedSemester(semester);
        setStage('subject_selection');
    };

    const handleSubjectSelect = (subject: Subject) => {
        const paperForSubject = papers.find(p => p.subjectId === subject.id);
        if (paperForSubject) {
            setSelectedSubject(subject);
            setCurrentPaper(paperForSubject);
            setStage('paper_view');
        }
    };

    const handleGenerateQuestion = () => {
        if (currentPaper && currentPaper.questions.length > 0) {
            const randomIndex = Math.floor(Math.random() * currentPaper.questions.length);
            setAssignedQuestion(currentPaper.questions[randomIndex]);
            setStage('test_taking');
        }
    };

    const handleSubmit = () => {
        if (assignedQuestion && currentPaper && currentUser) {
            const newSubmission: Test = {
                id: `test-${Date.now()}`,
                paper: currentPaper,
                selectedQuestion: assignedQuestion,
                studentId: currentUser.id,
                studentName: currentUser.name,
                studentAnswer: studentAnswer,
                submittedAt: new Date(),
            };
            addTest(newSubmission);
            setStage('submitted');
        }
    };
    
    const reset = () => {
        setStudentSelectedSemester(null);
        setStage('semester_selection');
        setSelectedSubject(null);
        setCurrentPaper(null);
        setAssignedQuestion(null);
        setStudentAnswer('');
    };

    const renderContent = () => {
        switch (stage) {
            case 'semester_selection':
                return (
                    <div>
                        <h3 className="text-2xl font-bold text-brand-text font-display mb-6">Select Your Semester</h3>
                        {availableSemesters.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {availableSemesters.map(semester => (
                                    <button
                                        key={semester}
                                        onClick={() => handleSemesterSelect(semester)}
                                        className="p-8 border border-brand-primary/20 rounded-lg text-brand-text font-semibold text-lg hover:bg-brand-primary/20 hover:border-brand-primary transition-all duration-300"
                                    >
                                        Semester {semester}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <p className="text-brand-text/80 text-center py-8">No tests are available at the moment. Please check back later.</p>
                        )}
                    </div>
                );

            case 'subject_selection':
                return (
                    <div>
                        <button onClick={() => {
                                setStudentSelectedSemester(null);
                                setStage('semester_selection');
                            }} className="text-sm text-brand-secondary hover:underline mb-4">
                           &larr; Back to Semesters
                        </button>
                        <h3 className="text-2xl font-bold text-brand-text font-display mb-6">Select a Subject for Semester {studentSelectedSemester}</h3>
                        {availableSubjects.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {availableSubjects.map(subject => (
                                    <button
                                        key={subject.id}
                                        onClick={() => handleSubjectSelect(subject)}
                                        className="p-8 border border-brand-primary/20 rounded-lg text-brand-text font-semibold text-lg hover:bg-brand-primary/20 hover:border-brand-primary transition-all duration-300"
                                    >
                                        {subject.name}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <p className="text-brand-text/80 text-center py-8">No tests are available for this semester.</p>
                        )}
                    </div>
                );

            case 'paper_view':
                return (
                    <div>
                        <button onClick={() => setStage('subject_selection')} className="text-sm text-brand-secondary hover:underline mb-4">
                           &larr; Back to Subjects
                        </button>
                        <h3 className="text-2xl font-bold text-brand-text font-display mb-2">{currentPaper?.title}</h3>
                        <p className="text-brand-text/80 mb-6">Review the questions below. Click the button to be assigned one question to answer.</p>
                        <div className="space-y-4 max-h-96 overflow-y-auto p-4 bg-brand-bg/30 rounded-lg border border-brand-primary/10">
                            {currentPaper?.questions.map((q, index) => (
                                <div key={q.id} className="p-3 border-b border-brand-primary/20 last:border-b-0">
                                    <p className="font-semibold text-brand-text/90">{index + 1}. {q.text}</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 flex justify-center">
                            <button
                                onClick={handleGenerateQuestion}
                                className="relative group bg-brand-primary text-brand-text font-bold py-3 px-8 rounded-lg overflow-hidden transition-all duration-300 transform hover:scale-105 shadow-lg shadow-brand-primary/30"
                            >
                                <span className="relative z-10">Generate My Question</span>
                                <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                            </button>
                        </div>
                    </div>
                );

            case 'test_taking':
                return (
                     <div>
                        <h3 className="text-2xl font-bold text-brand-text font-display mb-2">Your Assigned Question</h3>
                        <div className="p-6 my-4 bg-brand-bg/50 border border-brand-primary/20 rounded-lg">
                            <p className="text-lg font-semibold text-brand-text">{assignedQuestion?.text}</p>
                        </div>
                        <textarea
                            value={studentAnswer}
                            onChange={(e) => setStudentAnswer(e.target.value)}
                            placeholder="Write your code or answer here..."
                            className="w-full h-80 p-4 border border-brand-primary/30 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-card text-brand-text font-mono"
                        />
                        <div className="mt-6 flex justify-end gap-4">
                             <button onClick={reset} className="font-bold py-2 px-6 rounded-lg transition duration-300 bg-brand-primary/20 text-brand-text hover:bg-brand-primary/40">
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="bg-green-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-600 shadow-lg hover:shadow-green-500/40"
                            >
                                Submit Answer
                            </button>
                        </div>
                    </div>
                );

            case 'submitted':
                return (
                    <div className="text-center flex flex-col items-center justify-center h-full">
                        <h2 className="text-3xl font-bold text-brand-text mb-4 font-display">Submission Received!</h2>
                        <p className="text-xl text-brand-text/80 mb-8">Your answer has been submitted successfully.</p>
                        <button
                            onClick={reset}
                            className="relative group bg-brand-primary text-brand-text font-bold py-3 px-8 rounded-lg overflow-hidden transition-all duration-300 transform hover:scale-105 shadow-lg shadow-brand-primary/30"
                        >
                           <span className="relative z-10">Back to Semester Selection</span>
                           <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                        </button>
                    </div>
                );
            
            default:
                return null;
        }
    };

    return (
        <div className="animate-slide-in h-full">
            {renderContent()}
        </div>
    );
};

export default StudentTestPortal;