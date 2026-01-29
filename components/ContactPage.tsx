import React, { useState } from 'react';
import { Page } from '../types';

interface ContactPageProps {
    navigate: (page: Page) => void;
}

const ContactPage: React.FC<ContactPageProps> = ({ navigate }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const inputClasses = "mt-1 block w-full border border-brand-primary/30 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary bg-brand-bg/50 text-brand-text";
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const subject = encodeURIComponent(`Contact Form Submission from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
        const mailtoLink = `mailto:kulkarniritika52@gmail.com?subject=${subject}&body=${body}`;
        
        window.location.href = mailtoLink;
        setSubmitted(true);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-transparent p-6">
            <div className="max-w-2xl w-full mx-auto bg-brand-card/80 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-10">
                <h1 className="text-4xl font-extrabold text-brand-text mb-6 text-center font-display">Contact Us</h1>
                {submitted ? (
                    <div className="text-center text-brand-text">
                        <p className="text-lg">Thank you for your message!</p>
                        <p className="text-brand-text/80">Your email client should have opened. If not, you can manually email us at kulkarniritika52@gmail.com.</p>
                         <div className="flex items-center justify-center pt-6">
                            <button
                                type="button"
                                onClick={() => navigate(Page.Home)}
                                className="bg-brand-primary/20 text-brand-text font-bold py-2 px-4 rounded-lg hover:bg-brand-primary/40"
                            >
                                Back to Home
                            </button>
                        </div>
                    </div>
                ) : (
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-brand-text/80">Full Name</label>
                            <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className={inputClasses} required />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-brand-text/80">Email Address</label>
                            <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClasses} required />
                        </div>
                        <div>
                            <label htmlFor="message" className="block text-sm font-medium text-brand-text/80">Message</label>
                            <textarea id="message" rows={4} value={message} onChange={e => setMessage(e.target.value)} className={inputClasses} required></textarea>
                        </div>
                         <div className="flex items-center justify-between pt-4">
                            <button
                                type="button"
                                onClick={() => navigate(Page.Home)}
                                className="bg-brand-primary/20 text-brand-text font-bold py-2 px-4 rounded-lg hover:bg-brand-primary/40"
                            >
                                Back to Home
                            </button>
                            <button
                                type="submit"
                                 className="relative group bg-brand-primary text-brand-text font-bold py-2 px-6 rounded-lg overflow-hidden transition-all duration-300 shadow-lg shadow-brand-primary/30"
                            >
                                <span className="relative z-10">Send Message</span>
                                <span className="absolute inset-0 bg-brand-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ContactPage;