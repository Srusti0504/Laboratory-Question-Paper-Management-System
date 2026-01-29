export enum Page {
    Home = 'home',
    About = 'about',
    Contact = 'contact',
    TeacherLogin = 'teacher-login',
    StudentLogin = 'student-login',
    TeacherRegister = 'teacher-register',
    TeacherDashboard = 'teacher-dashboard',
    StudentDashboard = 'student-dashboard',
}

export enum Role {
    Teacher = 'Teacher',
    Student = 'Student',
}

interface BaseUser {
    id: string;
    name: string;
    profilePicture: string;
}

export interface Teacher extends BaseUser {
    role: Role.Teacher;
    email: string;
    password?: string;
}

export interface Student extends BaseUser {
    role: Role.Student;
    usn: string;
    semester: number;
}

export type User = Teacher | Student;

export enum Difficulty {
    Easy = 'Easy',
    Medium = 'Medium',
    Hard = 'Hard',
}

export enum QuestionType {
    Descriptive = 'Descriptive',
    MCQ = 'MCQ',
}

export interface Question {
    id: string;
    text: string;
    answerKey: string;
    difficulty: Difficulty;
    topic: string; 
    teacherId: string; // Added to associate question with a teacher
    type?: QuestionType;
    options?: string[];
    correctAnswerIndex?: number;
}

export interface Subject {
    id: string;
    name: string;
    syllabus: string;
    teacherId: string;
    semester: number;
    syllabusFileName?: string;
}

export interface Paper {
    id: string;
    title: string;
    subjectId: string; 
    difficulty: Difficulty;
    questions: Question[];
    teacherId: string;
}

export interface Test {
    id: string;
    paper: Paper;
    studentName: string;
    studentId: string;
    submittedAt: Date;
    selectedQuestion?: Question;
    studentAnswer?: string;
    answers?: (number | null)[];
    score?: number;
    teacherFeedback?: string;
}

export interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    isLoading?: boolean;
}