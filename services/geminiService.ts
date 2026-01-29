import { GoogleGenAI, Type } from "@google/genai";
import { Difficulty, Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const descriptiveQuestionSchema = {
    type: Type.OBJECT,
    properties: {
        text: { type: Type.STRING, description: 'The descriptive (open-ended) practical lab question text. This should be a programming problem.' },
        answerKey: { type: Type.STRING, description: 'A detailed answer key or main points for the descriptive question, including example code where applicable.' },
        difficulty: { type: Type.STRING, enum: Object.values(Difficulty), description: 'The difficulty of the question.' },
        topic: { type: Type.STRING, description: 'The topic or subject of the question.' },
    },
    required: ['text', 'answerKey', 'difficulty', 'topic'],
};

export const generateQuestions = async (count: number, subjectName: string, syllabus: string, difficulty: Difficulty): Promise<Omit<Question, 'id' | 'teacherId'>[]> => {
    const prompt = `Generate ${count} descriptive practical lab programming questions for the subject: ${subjectName}. The questions must be strictly based on the following syllabus: "${syllabus}". The difficulty level should be ${difficulty}. For each question, provide a detailed programming problem and an answer key outlining the expected solution, including sample code if necessary. Return the result as a JSON object with a single key "questions" which is an array of question objects.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    questions: {
                        type: Type.ARRAY,
                        items: descriptiveQuestionSchema
                    }
                },
                required: ['questions']
            },
        },
    });

    const jsonText = response.text.trim();
    try {
        const result = JSON.parse(jsonText);
        if (result.questions && Array.isArray(result.questions)) {
            return result.questions.map((q: any) => ({ ...q, topic: subjectName }));
        } else {
            console.error("Invalid JSON response format from AI. Expected a 'questions' array.", result);
            throw new Error("Invalid JSON response format from AI.");
        }
    } catch (e) {
        console.error("Failed to parse JSON response from Gemini:", jsonText, e);
        throw new Error("Could not generate questions. The AI returned an invalid format.");
    }
};

export const extractQuestionsFromFile = async (fileBase64: string, mimeType: string, subjectName: string): Promise<Omit<Question, 'id' | 'teacherId'>[]> => {
    const prompt = `You are an intelligent teaching assistant. Your task is to extract practical programming lab questions and their corresponding answer keys from the provided document. Identify each distinct question and its solution. Return the result as a JSON object with a single key "questions" which is an array of question objects. Ensure the 'topic' for each question is set to '${subjectName}'.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: prompt },
                { inlineData: { mimeType, data: fileBase64 } }
            ]
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    questions: {
                        type: Type.ARRAY,
                        items: descriptiveQuestionSchema
                    }
                },
                required: ['questions']
            }
        }
    });

    const jsonText = response.text.trim();
    try {
        const result = JSON.parse(jsonText);
        if (result.questions && Array.isArray(result.questions)) {
            return result.questions.map((q: any) => ({ ...q, topic: subjectName }));
        } else {
            console.error("Invalid JSON response format from AI during file extraction.", result);
            throw new Error("Invalid JSON response format from AI.");
        }
    } catch (e) {
        console.error("Failed to parse JSON response from Gemini during file extraction:", jsonText, e);
        throw new Error("Could not extract questions from the file. The AI returned an invalid format.");
    }
};

export const summarizeSyllabus = async (syllabusText: string): Promise<string> => {
    const prompt = `Summarize the following academic syllabus into a concise overview. Focus on the main topics and learning objectives. The summary should be a single, well-structured paragraph, suitable for a quick reference. Do not use markdown, lists, or headings. Here is the syllabus:\n\n"${syllabusText}"`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });

    return response.text;
};

const gradingSchema = {
    type: Type.OBJECT,
    properties: {
        score: { type: Type.NUMBER, description: 'A suggested score out of 10 based on the answer\'s correctness, completeness, and adherence to the answer key.' },
        feedback: { type: Type.STRING, description: 'Constructive feedback for the student, explaining what they did well and where they can improve.' },
    },
    required: ['score', 'feedback'],
};

export const gradeStudentAnswer = async (question: string, answerKey: string, studentAnswer: string): Promise<{ score: number; feedback: string; }> => {
    const prompt = `Act as an expert teaching assistant for a computer science lab course. Your task is to grade a student's answer for a practical programming question.
    
    Here is the information:
    - The Question: "${question}"
    - The Official Answer Key / Expected Solution: "${answerKey}"
    - The Student's Submitted Answer: "${studentAnswer}"

    Please provide the following in a JSON format:
    1. A "score" out of 10.
    2. Constructive "feedback" for the student. The feedback should be encouraging, highlight correct aspects, and clearly point out errors or areas for improvement based on the answer key.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: gradingSchema,
        },
    });

    const jsonText = response.text.trim();
    try {
        const result = JSON.parse(jsonText);
        if (result.score !== undefined && result.feedback) {
            return result;
        } else {
            console.error("Invalid JSON response format from AI for grading.", result);
            throw new Error("Invalid JSON response format from AI.");
        }
    } catch (e) {
        console.error("Failed to parse JSON grading response from Gemini:", jsonText, e);
        throw new Error("Could not grade answer. The AI returned an invalid format.");
    }
};

type ChatHistory = {
    role: string;
    parts: { text: string }[];
}[];


export const getTeacherChatResponse = async (chatHistory: ChatHistory, userMessage: string): Promise<string> => {
    const systemInstruction = `You are an AI assistant for teachers using the LabQMS platform. Be helpful, concise, and professional. Format your responses using markdown for better readability.
    You can help with tasks like creating lesson plans, explaining concepts, suggesting lab activities, or generating quiz questions.
    The current chat history is provided.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [...chatHistory, { role: 'user', parts: [{ text: userMessage }] }],
        config: {
            systemInstruction
        }
    });

    return response.text;
};


export const getStudentChatResponse = async (chatHistory: ChatHistory, userMessage: string): Promise<string> => {
    const systemInstruction = `You are an AI study buddy for students using the LabQMS platform. Be friendly, encouraging, and helpful. Format your responses using markdown for better readability.
    You can help students understand difficult topics, prepare for tests, and answer questions about their coursework.
    Do not give away direct answers to test questions, but guide them to the solution. The current chat history is provided.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [...chatHistory, { role: 'user', parts: [{ text: userMessage }] }],
        config: {
            systemInstruction
        }
    });

    return response.text;
};