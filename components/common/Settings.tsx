import React, { useState } from 'react';

const Settings: React.FC = () => {
    const [notifications, setNotifications] = useState({ email: true, push: false });

    const handleNotificationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = event.target;
        setNotifications(prev => ({ ...prev, [name]: checked }));
    };

    const inputClasses = "border-brand-primary/30 bg-brand-bg text-brand-text focus:ring-brand-primary";
    const buttonClasses = "bg-brand-primary text-brand-text hover:bg-brand-secondary shadow-brand-primary/30";
    const switchBgClasses = "bg-brand-bg/50";
    const switchCheckedClasses = "peer-checked:bg-brand-primary";

    return (
        <div className="space-y-8 max-w-3xl mx-auto">
            <div>
                <h3 className={`text-2xl font-bold mb-6 text-brand-text font-display`}>Notification Settings</h3>
                <div className="space-y-4">
                    <label className="flex items-center justify-between cursor-pointer">
                        <span className={`text-lg text-brand-text/80`}>Email Notifications</span>
                        <div className="relative">
                            <input type="checkbox" name="email" checked={notifications.email} onChange={handleNotificationChange} className="sr-only peer" />
                            <div className={`w-11 h-6 ${switchBgClasses} rounded-full peer after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white ${switchCheckedClasses}`}></div>
                        </div>
                    </label>
                    <label className="flex items-center justify-between cursor-pointer">
                        <span className={`text-lg text-brand-text/80`}>Push Notifications</span>
                         <div className="relative">
                            <input type="checkbox" name="push" checked={notifications.push} onChange={handleNotificationChange} className="sr-only peer" />
                            <div className={`w-11 h-6 ${switchBgClasses} rounded-full peer after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white ${switchCheckedClasses}`}></div>
                        </div>
                    </label>
                </div>
            </div>

            <div>
                <h3 className={`text-2xl font-bold mb-6 text-brand-text font-display`}>Security</h3>
                <form className="space-y-4">
                    <div>
                        <label className={`block text-sm font-medium text-brand-text/70`}>Current Password</label>
                        <input type="password" placeholder="••••••••" className={`mt-1 block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 ${inputClasses}`} />
                    </div>
                     <div>
                        <label className={`block text-sm font-medium text-brand-text/70`}>New Password</label>
                        <input type="password" placeholder="••••••••" className={`mt-1 block w-full rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 ${inputClasses}`} />
                    </div>
                     <div className="flex justify-end pt-2">
                         <button type="submit" className={`font-bold py-2 px-4 rounded-lg transition-all duration-300 shadow-lg ${buttonClasses}`}>Change Password</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Settings;