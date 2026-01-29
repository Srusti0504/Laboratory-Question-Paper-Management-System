import React, { createContext, useState, ReactNode } from 'react';
import { User, Role, Paper, Test, ChatMessage, Difficulty, Teacher, Student, Subject, Question } from '../types';

// Helper to format names nicely
const toTitleCase = (str: string): string => {
    return str.replace(
        /\w\S*/g,
        (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
};

// Data from the user-provided list
const studentData = [
    { usn: '2BA23IS041', name: 'MAHESH MARUTI MASHANATTI' },
    { usn: '2BA23IS069', name: 'RAHUL NARAYANAPPA BISANALLI' },
    { usn: '2BA23IS106', name: 'SUJAY SAMEER JOSHI' },
    { usn: '2BA23IS011', name: 'ANUSHA P NEERALAKERI' },
    { usn: '2BA23IS025', name: 'D M NIHARIKA' },
    { usn: '2BA23IS038', name: 'KSHITI BASAVARAJ PATIL' },
    { usn: '2BA23IS045', name: 'MEGHA BASAVARAJ GIRAGANVI' },
    { usn: '2BA23IS046', name: 'MEGHA MUDAKAPPA NYAMAGOUD' },
    { usn: '2BA23IS066', name: 'PUNITH BANI' },
    { usn: '2BA23IS080', name: 'SAMARTH' },
    { usn: '2BA23IS083', name: 'SANGAM GADDI' },
    { usn: '2BA23IS120', name: 'VIKAS SUBHAS KANNUR' },
    { usn: '2BA23IS005', name: 'AISHWARYA' },
    { usn: '2BA23IS017', name: 'BASAVARAJ' },
    { usn: '2BA23IS019', name: 'BHAVANA MALLIKARJUN HUNAGUND' },
    { usn: '2BA23IS022', name: 'CHETAN DUNDAPPA SHEBANNAVAR' },
    { usn: '2BA23IS027', name: 'DEEPIKA' },
    { usn: '2BA23IS035', name: 'KAVYANJALI BASAPPA B PATIL' },
    { usn: '2BA23IS049', name: 'NEHA BASAVANAL' },
    { usn: '2BA23IS051', name: 'PALLAVI M TIMALAPUR' },
    { usn: '2BA23IS054', name: 'POORVI SHIVAYYA JADIMATH' },
    { usn: '2BA23IS062', name: 'PREETI PRAKASH DEVARADDI' },
    { usn: '2BA23IS064', name: 'PRIYANKA DHAVALESHWAR' },
    { usn: '2BA23IS076', name: 'ROOPA SANJAY JEDAR' },
    { usn: '2BA23IS078', name: 'SAHANA S KALHOL' },
    { usn: '2BA23IS079', name: 'SAKSHI PRABHULING SAVALAGI' },
    { usn: '2BA23IS085', name: 'SAVITRI GOUDAPPA BIRADAR' },
    { usn: '2BA23IS086', name: 'SHAILA RAMAPPA HEBASUR' },
    { usn: '2BA23IS088', name: 'SHREYA SURESH FAKIRAPUR' },
    { usn: '2BA23IS089', name: 'SHRILAXMI VEERANNA GONDI' },
    { usn: '2BA23IS091', name: 'SNEHA CHANDRASHEKHAR YALIGAR' },
    { usn: '2BA23IS095', name: 'SOUMYA MALLAPPA TIPARADDI' },
    { usn: '2BA23IS098', name: 'SRUSHTI ASHOK TELI' },
    { usn: '2BA23IS099', name: 'SRUSHTI GANESH NARA' },
    { usn: '2BA23IS102', name: 'SUDEEP RAMESH RATHOD' },
    { usn: '2BA23IS104', name: 'SUDHARANI SOMANATH NAGATHAN' },
    { usn: '2BA23IS108', name: 'SWAYAM ANDANAYYA HIREMATH' },
    { usn: '2BA23IS109', name: 'TANISH KESHAV KUNTHE' },
    { usn: '2BA23IS115', name: 'VANDANA KADALAGI' },
    { usn: '2BA23IS119', name: 'VIJAYALAXMI SHANMUKH SANAPETI' },
    { usn: '2BA23IS002', name: 'ADARSH KALAGUDI' },
    { usn: '2BA23IS012', name: 'ARAFAT KHAZI' },
    { usn: '2BA23IS016', name: 'BASAVARAJ SADASIV ITTI' },
    { usn: '2BA23IS031', name: 'GOURI SUBODHA DESAI' },
    { usn: '2BA23IS040', name: 'MADHU SAKKARAGOUD GIRADDI' },
    { usn: '2BA23IS042', name: 'MALLIKARJUN PAWALE' },
    { usn: '2BA23IS043', name: 'MAYURI VIRUPAKSH KODOLLI' },
    { usn: '2BA23IS050', name: 'NISHCHIT V RAO' },
    { usn: '2BA23IS058', name: 'PRANAV KORWAR' },
    { usn: '2BA23IS077', name: 'SAHANA M PUJAR' },
    { usn: '2BA23IS111', name: 'TRIVENI SHEKHARAPPA KALAVVAGOL' },
    { usn: '2BA23IS112', name: 'TRUPTI D KONNUR' },
    { usn: '2BA23IS114', name: 'VAISHNAVI RAMESH SUNAGAR' },
    { usn: '2BA23IS001', name: 'ABHISHEK' },
    { usn: '2BA23IS018', name: 'BHAGYASHREE APPASAB KUMBAR' },
    { usn: '2BA23IS037', name: 'KSHAMA NARAYAN PENDSE' },
    { usn: '2BA23IS047', name: 'NAVEEN SHRISHAIL HUNSHYAL' },
    { usn: '2BA23IS052', name: 'PARTH MANE' },
    { usn: '2BA23IS059', name: 'PRASHANT HANAMANTH CHINNANAGOUDAR' },
    { usn: '2BA23IS113', name: 'TUSHAR HIREMATH' },
    { usn: '2BA24IS408', name: 'PREETAM RAJARAM JOSHI' },
    { usn: '2BA24IS409', name: 'ROHIT SUNIL LOKARE' },
    { usn: '2BA24IS410', name: 'SHRINIVAS VAIDYA' },
    { usn: '2BA24IS412', name: 'VAIBHAV RAGHAVENDRA KULKARNI' },
    { usn: '2BA22IS053', name: 'OMKAR D TATUSKAR' },
    { usn: '2BA23IS008', name: 'ANCHAL SAMAJ' },
    { usn: '2BA23IS067', name: 'PUSHKAR KULKARNI' },
    { usn: '2BA23IS123', name: 'VINAYAK SHIVANAND KILLEDAR' },
    { usn: '2BA24IS403', name: 'DARSHAN UMESH TUNGAL' },
    { usn: '2BA24IS407', name: 'PRAJWAL JOSHI' },
    { usn: '2BA23IS024', name: 'CHINMAYI BOPARDEKAR' },
    { usn: '2BA23IS070', name: 'RAKESH NIRONI' },
    { usn: '2BA23IS100', name: 'SRUSTI R KULKARNI' },
];

const newStudents: Student[] = studentData.map((student, index) => {
    let semester = 1;
    const admissionYearPrefix = student.usn.substring(3, 5);
    const currentYear = new Date().getFullYear();
    const admissionYear = 2000 + parseInt(admissionYearPrefix, 10);
    const yearsPassed = currentYear - admissionYear;

    if (yearsPassed >= 0) {
        semester = yearsPassed * 2 + 1;
    }
    
    semester = Math.min(semester, 8);
    
    return {
        id: `s${index + 1}`,
        name: toTitleCase(student.name),
        usn: student.usn,
        role: Role.Student,
        profilePicture: `https://i.pravatar.cc/150?u=${student.usn}`,
        semester: semester,
    };
});

const initialUsers: User[] = [
    { id: 't1', name: 'Dr. Evelyn Reed', email: 'teacher@example.com', password: 'password', role: Role.Teacher, profilePicture: 'https://i.pravatar.cc/150?u=teacher1' },
    ...newStudents
];

const initialSubjects: Subject[] = [
    { id: 'subj-1', name: 'Data Structures', syllabus: 'Basics of C programming, Stacks, Queues, Singly and Doubly Linked Lists, Circular Linked Lists, Trees, Binary Search Trees, Graph Traversals (BFS, DFS).', teacherId: 't1', semester: 3, syllabusFileName: 'DS_Syllabus_2024.pdf' },
    { id: 'subj-2', name: 'DBMS', syllabus: 'Relational Model concepts, SQL (DDL, DML, DCL), Joins, Normalization (1NF, 2NF, 3NF), Transactions, Concurrency Control.', teacherId: 't1', semester: 4 },
    { id: 'subj-3', name: 'Programming in C', syllabus: 'Basics of C, variables, data types, operators, control flow, functions, pointers, arrays, strings.', teacherId: 't1', semester: 1 },
];

const initialQuestions: Question[] = [
    { id: 'q1', text: 'Write a C program to implement a stack using arrays.', answerKey: 'A full C program is required, including functions for push, pop, peek, and display.', difficulty: Difficulty.Medium, topic: 'Data Structures', teacherId: 't1' },
    { id: 'q2', text: 'Write an SQL query to find the second highest salary from an "Employees" table.', answerKey: 'SELECT MAX(Salary) FROM Employees WHERE Salary < (SELECT MAX(Salary) FROM Employees);', difficulty: Difficulty.Medium, topic: 'DBMS', teacherId: 't1' },
];

const initialPapers: Paper[] = [];
const initialTests: Test[] = [];

interface AppContextType {
    currentUser: User | null;
    users: User[];
    subjects: Subject[];
    papers: Paper[];
    tests: Test[];
    questions: Question[];
    chatHistories: { [userId: string]: ChatMessage[] };
    chatArchives: { [userId: string]: ChatMessage[][] };
    initialChatMessage: ChatMessage;
    login: (val1: string, val2: string) => boolean;
    logout: () => void;
    register: (name: string, email: string, password: string, role: Role) => void;
    addSubject: (subject: Omit<Subject, 'id' | 'teacherId'>) => void;
    addPaper: (paper: Paper) => void;
    addTest: (test: Test) => void;
    updateUser: (user: User) => void;
    updateTest: (updatedTest: Test) => void;
    addQuestion: (question: Omit<Question, 'id'>) => void;
    addMultipleQuestions: (questions: Omit<Question, 'id' | 'teacherId'>[], subjectName: string) => void;
    updateQuestion: (updatedQuestion: Question) => void;
    deleteQuestion: (questionId: string) => void;
    setChatHistory: (userId: string, messages: ChatMessage[]) => void;
    clearChatHistory: (userId: string) => void;
    loadArchivedChat: (userId: string, archiveIndex: number) => void;
    studentSelectedSemester: number | null;
    setStudentSelectedSemester: (semester: number | null) => void;
}

export const AppContext = createContext<AppContextType>({} as AppContextType);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
    const [papers, setPapers] = useState<Paper[]>(initialPapers);
    const [tests, setTests] = useState<Test[]>(initialTests);
    const [questions, setQuestions] = useState<Question[]>(initialQuestions);
    const [studentSelectedSemester, setStudentSelectedSemester] = useState<number | null>(null);

    const initialChatMessage: ChatMessage = { id: 'initial', text: "Hello! How can I help you today?", sender: 'ai' };
    const [chatHistories, setChatHistories] = useState<{ [userId: string]: ChatMessage[] }>({});
    const [chatArchives, setChatArchives] = useState<{ [userId: string]: ChatMessage[][] }>({});

    const login = (val1: string, val2: string): boolean => {
        const user = users.find(u => {
            if (u.role === Role.Student) {
                return u.name.toLowerCase() === val1.toLowerCase() && (u as Student).usn.toLowerCase() === val2.toLowerCase();
            } else {
                const teacher = u as Teacher;
                return teacher.email === val1 && teacher.password === val2;
            }
        });

        if (user) {
            setCurrentUser(user);
            return true;
        }
        return false;
    };

    const logout = () => {
        setCurrentUser(null);
        setStudentSelectedSemester(null);
    };

    const register = (name: string, email: string, password: string, role: Role) => {
        if (role === Role.Student) throw new Error('Student registration is not allowed.');
        if (users.some(u => u.role === Role.Teacher && (u as Teacher).email === email)) throw new Error('Teacher with this email already exists.');
        const newTeacher: Teacher = { id: `user-${Date.now()}`, name, email, password, role, profilePicture: `https://i.pravatar.cc/150?u=${email}` };
        setUsers(prev => [...prev, newTeacher]);
        setCurrentUser(newTeacher);
    };

    const addSubject = (subject: Omit<Subject, 'id' | 'teacherId'>) => {
        if (!currentUser) return;
        const newSubject: Subject = { id: `subj-${Date.now()}`, teacherId: currentUser.id, ...subject };
        setSubjects(prev => [...prev, newSubject]);
    };

    const addPaper = (paper: Paper) => setPapers(prev => [...prev, paper]);
    const addTest = (test: Test) => setTests(prev => [...prev, test]);
    
    const updateUser = (updatedUser: User) => {
        if (currentUser && currentUser.id === updatedUser.id) setCurrentUser(updatedUser);
        setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    };

    const updateTest = (updatedTest: Test) => setTests(prevTests => prevTests.map(t => t.id === updatedTest.id ? updatedTest : t));

    const addQuestion = (question: Omit<Question, 'id'>) => {
        if (!currentUser) return;
        const newQuestion: Question = { ...question, id: `q-${Date.now()}` };
        setQuestions(prev => [...prev, newQuestion]);
    };

    const addMultipleQuestions = (newQuestions: Omit<Question, 'id' | 'teacherId'>[]) => {
        if (!currentUser) return;
        const questionsToAdd: Question[] = newQuestions.map((q, i) => ({
            ...q,
            id: `q-file-${Date.now()}-${i}`,
            teacherId: currentUser.id,
        }));
        setQuestions(prev => [...prev, ...questionsToAdd]);
    };

    const updateQuestion = (updatedQuestion: Question) => setQuestions(prev => prev.map(q => q.id === updatedQuestion.id ? updatedQuestion : q));
    const deleteQuestion = (questionId: string) => setQuestions(prev => prev.filter(q => q.id !== questionId));

    const setChatHistory = (userId: string, messages: ChatMessage[]) => setChatHistories(prev => ({...prev, [userId]: messages}));
    
    const clearChatHistory = (userId: string) => {
        const currentHistory = chatHistories[userId];
        if (currentHistory && currentHistory.length > 1) {
            const newArchives = [...(chatArchives[userId] || []), currentHistory];
            setChatArchives(prev => ({ ...prev, [userId]: newArchives }));
        }
        setChatHistories(prev => ({ ...prev, [userId]: [initialChatMessage] }));
    };

    const loadArchivedChat = (userId: string, archiveIndex: number) => {
        const userArchives = chatArchives[userId];
        if (userArchives && userArchives[archiveIndex]) setChatHistory(userId, userArchives[archiveIndex]);
    };

    const contextValue: AppContextType = {
        currentUser, users, subjects, papers, tests, questions, login, logout, register, addSubject, addPaper, addTest, updateUser, updateTest, addQuestion, addMultipleQuestions, updateQuestion, deleteQuestion, chatHistories, chatArchives, initialChatMessage, setChatHistory, clearChatHistory, loadArchivedChat, studentSelectedSemester, setStudentSelectedSemester,
    };

    return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};