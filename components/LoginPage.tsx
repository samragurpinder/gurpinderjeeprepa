import React, { useState } from 'react';

interface LoginPageProps {
    onLogin: (email: string, password: string) => void;
    onSignUp: (email: string, password: string) => void;
    error: string | null;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onSignUp, error }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);

    const handleSubmit = () => {
        if (email.trim() && password.trim()) {
            if (isSignUp) {
                onSignUp(email.trim(), password.trim());
            } else {
                onLogin(email.trim(), password.trim());
            }
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    }

    return (
        <div className="flex items-center justify-center h-screen bg-background">
            <div className="w-full max-w-sm p-8 space-y-6 bg-surface rounded-xl shadow-lg animate-fade-in">
                <div className="text-center">
                     <div className="flex flex-col items-center justify-center mb-4">
                        <svg className="w-24 h-24 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 01-6.23-.693L4.2 15.3m15.6 0-1.275 1.275a2.25 2.25 0 01-3.182 0l-1.275-1.275M4.2 15.3l1.275 1.275a2.25 2.25 0 003.182 0l1.275-1.275"></path></svg>
                        <div className="mt-2 text-center">
                            <h1 className="text-5xl font-bold text-text-primary leading-tight">Gurpinder's</h1>
                            <p className="text-xl text-text-secondary">Prep Meter</p>
                        </div>
                    </div>
                </div>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="email" className="text-sm font-medium text-text-primary">
                            Email
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="w-full px-3 py-2 mt-1 bg-background border border-accent rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="Enter your email"
                            required
                            autoFocus
                        />
                    </div>
                    <div>
                        <label htmlFor="password"className="text-sm font-medium text-text-primary">
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="w-full px-3 py-2 mt-1 bg-background border border-accent rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="Enter your password"
                            required
                        />
                    </div>
                    {error && <p className="text-sm text-danger text-center animate-shake">{error}</p>}
                    <div className="flex flex-col space-y-2 pt-2">
                         <button
                            onClick={handleSubmit}
                            disabled={!email.trim() || !password.trim()}
                            className="w-full px-4 py-2 font-semibold text-white bg-primary rounded-md hover:bg-primary-light disabled:bg-secondary disabled:cursor-not-allowed transition-all transform hover:scale-105"
                        >
                            {isSignUp ? 'Sign Up' : 'Login'}
                        </button>
                        <button
                            onClick={() => setIsSignUp(!isSignUp)}
                            className="text-sm text-primary hover:underline"
                        >
                            {isSignUp ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;