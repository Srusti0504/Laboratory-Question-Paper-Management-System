import React, { useState, useRef, useEffect, useContext } from 'react';
import { Role } from '../../types';
import { CameraIcon, PencilAltIcon } from './Icons';
import { AppContext } from '../../contexts/AppContext';

const Profile: React.FC = () => {
    const { currentUser, updateUser } = useContext(AppContext);
    
    const [name, setName] = useState(currentUser?.name || '');
    const [isEditingName, setIsEditingName] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => { if(currentUser) { setName(currentUser.name); } }, [currentUser]);

    if (!currentUser) return <div className="text-center p-8">Please log in.</div>;

    const handleNameSave = () => {
        if (name.trim()) {
            updateUser({ ...currentUser, name: name.trim() });
            setIsEditingName(false);
        }
    };
    const handleProfilePictureClick = () => fileInputRef.current?.click();
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result === 'string') {
                    updateUser({ ...currentUser, profilePicture: reader.result });
                }
            };
            reader.readAsDataURL(file);
        }
    };
    
    return (
        <div className="max-w-2xl mx-auto">
            <h2 className={`text-3xl font-bold text-brand-text mb-8 font-display`}>My Profile</h2>
            
            <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                    <div className={`rounded-full ring-2 ring-brand-secondary animate-pulse-glow`}>
                        <img src={currentUser.profilePicture} alt="Profile" className="w-32 h-32 rounded-full object-cover"/>
                    </div>
                    <button onClick={handleProfilePictureClick} className={`absolute bottom-0 right-0 bg-brand-primary text-brand-text hover:bg-brand-secondary p-2 rounded-full transition-transform transform hover:scale-110 shadow-lg`}>
                        <CameraIcon className="w-5 h-5" />
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden"/>
                </div>

                <div className="text-center">
                    {isEditingName ? (
                         <div className="flex items-center gap-2">
                            <input 
                                type="text" value={name} onChange={(e) => setName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
                                className={`text-2xl font-bold text-center bg-transparent border-b-2 border-brand-primary focus:outline-none text-brand-text`}
                                autoFocus
                            />
                            <button onClick={handleNameSave} className="text-green-400 hover:text-green-300 font-bold">Save</button>
                            <button onClick={() => {setIsEditingName(false); setName(currentUser.name)}} className="text-red-400 hover:text-red-300">Cancel</button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <h3 className={`text-3xl font-bold text-brand-text font-display`}>{name}</h3>
                            <button onClick={() => setIsEditingName(true)} className={'text-brand-secondary hover:text-brand-primary'}>
                                <PencilAltIcon className="w-5 h-5"/>
                            </button>
                        </div>
                    )}
                    <p className={`text-lg text-brand-text/80`}>{currentUser.role}</p>
                </div>
            </div>

            <div className={`mt-8 border-t border-brand-primary/20 pt-6 space-y-4`}>
                <div>
                    <label className={`block text-sm font-medium text-brand-text/70`}>Email Address</label>
                    <p className={`text-lg text-brand-text/80`}>{currentUser.email}</p>
                </div>
                 <div>
                    <label className={`block text-sm font-medium text-brand-text/70`}>Account Created</label>
                    <p className={`text-lg text-brand-text/80`}>November 12, 2025</p>
                </div>
            </div>
        </div>
    );
};

export default Profile;