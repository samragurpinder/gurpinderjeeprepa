import React, { useContext, useState, useEffect, useMemo } from 'react';
import { UserContext } from '../App';
import { WellnessLog, DailyPlan, Doubt, SubjectName } from '../types';
import { LightBulbIcon, PencilSquareIcon, HeartIcon, PlusIcon, XMarkIcon, BeakerIcon, ClockIcon, TrashIcon, AdjustmentsHorizontalIcon, CheckCircleIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/solid';
import { ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Bar } from 'recharts';

const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};
const formatDateToDDMM = (dateStr: string): string => {
    const date = new Date(`${dateStr}T00:00:00`); // Use T00:00:00 to avoid timezone issues
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
};
const formatDateToDisplay = (dateStr: string): string => {
    const date = new Date(`${dateStr}T00:00:00`);
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};


const WellnessLogModal: React.FC<{
    onClose: () => void;
    onSave: (log: Omit<WellnessLog, 'date'>) => void;
    initialLog?: Omit<WellnessLog, 'date'>;
}> = ({ onClose, onSave, initialLog }) => {
    const [mood, setMood] = useState(initialLog?.mood || 3);
    const [sleepHours, setSleepHours] = useState(initialLog?.sleepHours?.toString() || '8');
    const [journal, setJournal] = useState(initialLog?.journal || '');

    const moodOptions = [{ mood: 1, emoji: '😞' }, { mood: 2, emoji: '😐' }, { mood: 3, emoji: '🙂' }, { mood: 4, emoji: '😊' }, { mood: 5, emoji: '😄' }];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ mood, sleepHours: parseFloat(sleepHours) || 0, journal });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-surface rounded-xl shadow-2xl w-full max-w-md p-6 relative" onClick={e => e.stopPropagation()}>
                 <h2 className="text-2xl font-bold text-text-primary mb-4">Log Today's Wellness</h2>
                 <button onClick={onClose} className="absolute top-4 right-4 text-text-secondary hover:text-primary transition-transform hover:rotate-90"><XMarkIcon className="w-6 h-6" /></button>
                 <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-text-primary">How are you feeling?</label>
                        <div className="flex justify-around items-center p-2 bg-background rounded-lg mt-1">
                            {moodOptions.map(opt => (
                                <button key={opt.mood} type="button" onClick={() => setMood(opt.mood)} className={`text-4xl p-2 rounded-full transition-transform hover:scale-125 ${mood === opt.mood ? 'bg-primary/20 scale-125' : ''}`}>
                                    {opt.emoji}
                                </button>
                            ))}
                        </div>
                    </div>
                     <div>
                        <label htmlFor="sleepHours" className="text-sm font-medium text-text-primary">How many hours did you sleep last night?</label>
                        <input id="sleepHours" type="number" step="0.5" value={sleepHours} onChange={e => setSleepHours(e.target.value)} className="w-full mt-1 p-2 bg-background border border-accent rounded-md focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                     <div>
                        <label htmlFor="journal" className="text-sm font-medium text-text-primary">A short note for today (optional)</label>
                        <textarea id="journal" value={journal} onChange={e => setJournal(e.target.value)} className="w-full mt-1 h-24 p-2 bg-background border border-accent rounded-md focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Any thoughts?"/>
                    </div>
                     <button type="submit" className="w-full bg-primary text-white py-2 rounded-md font-semibold hover:bg-primary-light transition-transform hover:scale-105">
                        Save Log
                    </button>
                 </form>
            </div>
        </div>
    );
};

const DoubtJournal: React.FC = () => {
    const { user, updateUser } = useContext(UserContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filter, setFilter] = useState<'All' | 'Still Confusing'>('All');
    
    // Form state
    const [subject, setSubject] = useState<SubjectName>('Physics');
    const [topic, setTopic] = useState('');
    const [description, setDescription] = useState('');

    const handleAddDoubt = (e: React.FormEvent) => {
        e.preventDefault();
        if (!topic.trim() || !description.trim()) return;
        const newDoubt: Doubt = {
            id: Date.now().toString(),
            subject,
            topic,
            description,
            date: formatDate(new Date()),
            status: 'Still Confusing'
        };
        updateUser(prev => ({ ...prev!, doubts: [newDoubt, ...prev!.doubts] }));
        // Reset form and close modal
        setTopic('');
        setDescription('');
        setIsModalOpen(false);
    };

    const handleToggleStatus = (doubtId: string) => {
        updateUser(prev => ({ ...prev!, doubts: prev!.doubts.map(d => d.id === doubtId ? { ...d, status: d.status === 'Cleared' ? 'Still Confusing' : 'Cleared' } : d)}));
    };
    
    const handleDeleteDoubt = (doubtId: string) => {
        updateUser(prev => ({ ...prev!, doubts: prev!.doubts.filter(d => d.id !== doubtId)}));
    };

    const filteredDoubts = useMemo(() => {
        if (!user?.doubts) return [];
        const sorted = [...user.doubts].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        if (filter === 'Still Confusing') {
            return sorted.filter(d => d.status === 'Still Confusing');
        }
        return sorted;
    }, [user?.doubts, filter]);

    const statusStyle = { 'Cleared': 'bg-success/20 text-success', 'Still Confusing': 'bg-warning/20 text-warning' };

    return (
        <div className="bg-surface p-6 rounded-xl shadow-md space-y-4 border border-accent transition-shadow hover:shadow-lg">
            {isModalOpen && (
                 <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setIsModalOpen(false)}>
                    <div className="bg-surface rounded-xl shadow-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-bold mb-4">Log a New Doubt</h3>
                        <form onSubmit={handleAddDoubt} className="space-y-3">
                            <select value={subject} onChange={e => setSubject(e.target.value as SubjectName)} className="w-full p-2 bg-background rounded-md"><option>Physics</option><option>Chemistry</option><option>Math</option></select>
                            <input type="text" placeholder="Topic / Chapter" value={topic} onChange={e => setTopic(e.target.value)} className="w-full p-2 bg-background rounded-md" required />
                            <textarea placeholder="Describe your doubt..." value={description} onChange={e => setDescription(e.target.value)} className="w-full h-28 p-2 bg-background rounded-md" required />
                            <div className="flex justify-end gap-2"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-accent rounded-md">Cancel</button><button type="submit" className="px-4 py-2 bg-primary text-white rounded-md">Add Doubt</button></div>
                        </form>
                    </div>
                </div>
            )}
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2"><BeakerIcon className="w-6 h-6 text-primary" /><h2 className="text-2xl font-bold text-text-primary">Doubt Journal</h2></div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center text-sm bg-background p-1 rounded-md">
                        <button onClick={() => setFilter('All')} className={`px-2 py-1 rounded ${filter === 'All' ? 'bg-primary text-white' : ''}`}>All</button>
                        <button onClick={() => setFilter('Still Confusing')} className={`px-2 py-1 rounded ${filter === 'Still Confusing' ? 'bg-primary text-white' : ''}`}>Pending</button>
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center bg-primary/20 text-primary py-2 px-3 rounded-md font-semibold hover:bg-primary/30"><PlusIcon className="w-5 h-5 mr-1" /> Log Doubt</button>
                </div>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                {filteredDoubts.map(doubt => (
                    <div key={doubt.id} className="bg-background p-3 rounded-lg">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-bold">{doubt.subject}: {doubt.topic}</p>
                                <p className="text-sm text-text-secondary">{doubt.description}</p>
                                {doubt.context && <p className="text-xs italic text-primary mt-1">{doubt.context}</p>}
                            </div>
                            <div className="flex flex-col items-end gap-1 text-xs">
                                <span className={`font-semibold px-2 py-0.5 rounded-full ${statusStyle[doubt.status]}`}>{doubt.status}</span>
                                <span className="text-text-secondary/70">{formatDateToDisplay(doubt.date)}</span>
                            </div>
                        </div>
                        <div className="flex justify-end items-center gap-2 mt-2 pt-2 border-t border-accent/50">
                            <button onClick={() => handleToggleStatus(doubt.id)} className="flex items-center text-xs text-secondary hover:text-primary"><CheckCircleIcon className="w-4 h-4 mr-1"/>Toggle Status</button>
                            <button onClick={() => handleDeleteDoubt(doubt.id)} className="flex items-center text-xs text-secondary hover:text-danger"><TrashIcon className="w-4 h-4 mr-1"/>Delete</button>
                        </div>
                    </div>
                ))}
                {filteredDoubts.length === 0 && <p className="text-center text-text-secondary py-4">No doubts logged here. Keep up the good work!</p>}
            </div>
        </div>
    );
};

const UtilityTimer: React.FC = () => {
    const [time, setTime] = useState(0); // in milliseconds
    const [isActive, setIsActive] = useState(false);
    const [isCountdownMode, setIsCountdownMode] = useState(false);
    const [countdownInput, setCountdownInput] = useState('10');
    const [initialTime, setInitialTime] = useState(0);
    
    useEffect(() => {
        let interval: number | undefined = undefined;
        if (isActive) {
            const startTime = Date.now() - time;
            interval = window.setInterval(() => {
                if (isCountdownMode) {
                    const remaining = initialTime - (Date.now() - startTime);
                    if (remaining <= 0) {
                        clearInterval(interval);
                        setIsActive(false);
                        setTime(0);
                        alert('Timer Completed!');
                    } else {
                        setTime(remaining);
                    }
                } else { // Stopwatch
                    setTime(Date.now() - startTime);
                }
            }, 10);
        }
        return () => window.clearInterval(interval);
    }, [isActive, isCountdownMode, initialTime]);

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = Math.floor((ms % 1000) / 10);
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}:${String(milliseconds).padStart(2, '0')}`;
    };

    const handleSetCountdown = () => {
        const minutes = parseFloat(countdownInput);
        if (!isNaN(minutes) && minutes > 0) {
            const ms = minutes * 60 * 1000;
            setTime(ms);
            setInitialTime(ms);
            setIsCountdownMode(true);
            setIsActive(false);
        }
    };
    
    const handleReset = () => {
        setIsActive(false);
        if (isCountdownMode) {
            setTime(initialTime);
        } else {
            setTime(0);
        }
    };
    
    const handleToggleMode = () => {
        handleReset();
        setIsCountdownMode(prev => !prev);
        if(!isCountdownMode) { // Switching to countdown
            handleSetCountdown();
        } else { // Switching to stopwatch
            setTime(0);
            setInitialTime(0);
        }
    }


    return (
        <div className="bg-surface p-6 rounded-xl shadow-md space-y-4 border border-accent transition-shadow hover:shadow-lg text-center">
            <div className="flex items-center justify-center space-x-2"><ClockIcon className="w-6 h-6 text-primary" /><h2 className="text-2xl font-bold text-text-primary">Utility Timer</h2></div>
            
            <div className="flex items-center justify-center gap-2">
                <label className="flex items-center cursor-pointer">
                    <span className="mr-2 text-text-secondary">Stopwatch</span>
                    <div className="relative">
                        <input type="checkbox" checked={isCountdownMode} onChange={handleToggleMode} className="sr-only" />
                        <div className="block bg-gray-600 w-14 h-8 rounded-full"></div>
                        <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition ${isCountdownMode ? 'transform translate-x-full bg-primary' : ''}`}></div>
                    </div>
                    <span className="ml-2 text-text-secondary">Countdown</span>
                </label>
            </div>
            
            {isCountdownMode && (
                <div className="flex items-center justify-center gap-2">
                    <input type="number" value={countdownInput} onChange={e => setCountdownInput(e.target.value)} className="w-24 p-2 text-center bg-background rounded-md border border-accent" placeholder="Mins" disabled={isActive}/>
                    <button onClick={handleSetCountdown} disabled={isActive} className="px-4 py-2 bg-accent text-text-secondary rounded-md font-semibold disabled:opacity-50">Set</button>
                </div>
            )}

            <p className="font-mono text-5xl font-bold text-text-primary py-4 bg-background rounded-lg">{formatTime(time)}</p>
            <div className="flex justify-center gap-4">
                <button onClick={() => setIsActive(!isActive)} className="w-24 px-4 py-2 bg-primary text-white rounded-md font-semibold">{isActive ? 'Pause' : 'Start'}</button>
                <button onClick={handleReset} className="w-24 px-4 py-2 bg-accent text-text-secondary rounded-md font-semibold">Reset</button>
            </div>
        </div>
    );
};

const Notes: React.FC = () => {
    const { user, updateUser } = useContext(UserContext);
    const [notes, setNotes] = useState(user?.notes || '');
    const [isSaving, setIsSaving] = useState(false);
    const [showSaved, setShowSaved] = useState(false);
    const [isLogModalOpen, setIsLogModalOpen] = useState(false);

    const quote = user?.dailyQuote?.quote || 'The secret to getting ahead is getting started.';
    const todayString = useMemo(() => formatDate(new Date()), []);
    const todaysLog = useMemo(() => user?.wellnessLogs.find(log => log.date === todayString), [user?.wellnessLogs, todayString]);

    const chartData = useMemo(() => {
        if (!user) return [];

        const calculateEfficiency = (plan: DailyPlan | undefined): number | null => {
            if (!plan || !plan.schedule) return null;
            const scheduledSlots = plan.schedule.filter(s => s.plannedTopicId);
            if (scheduledSlots.length === 0) return null;
            const completedSlots = scheduledSlots.filter(s => s.status === 'Completed').length;
            const efficiency = (completedSlots / scheduledSlots.length) * 100;
            return isNaN(efficiency) ? null : efficiency;
        };
        
        const sortedLogs = [...user.wellnessLogs].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        return sortedLogs.slice(-30).map(log => {
            const dailyPlan = user.dailyPlans.find(p => p.date === log.date);
            const efficiency = calculateEfficiency(dailyPlan);
            return {
                date: formatDateToDDMM(log.date),
                Mood: log.mood,
                'Sleep Hours': log.sleepHours,
                'Efficiency (%)': efficiency !== null ? parseFloat(efficiency.toFixed(0)) : null,
            };
        });
    }, [user]);


    useEffect(() => {
        if(user?.notes) {
            setNotes(user.notes);
        }
    }, [user?.notes]);

    const handleSaveLog = (log: Omit<WellnessLog, 'date'>) => {
        if (!user) return;
        const newLog = { ...log, date: todayString };
        const otherLogs = user.wellnessLogs.filter(l => l.date !== todayString);
        updateUser({ wellnessLogs: [...otherLogs, newLog].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()) });
    };

    const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setNotes(e.target.value);
    };

    const handleSaveNotes = () => {
        if (!user) return;
        setIsSaving(true);
        updateUser({ notes: notes });
        setTimeout(() => {
            setIsSaving(false);
            setShowSaved(true);
            setTimeout(() => setShowSaved(false), 2000); 
        }, 500); 
    };

    return (
        <div className="space-y-6">
            {isLogModalOpen && <WellnessLogModal onClose={() => setIsLogModalOpen(false)} onSave={handleSaveLog} initialLog={todaysLog} />}
            <div className="flex items-center space-x-3">
                 <HeartIcon className="w-10 h-10 text-primary" />
                 <h1 className="text-3xl font-bold text-text-primary">Wellness, Doubts & Tools</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <DoubtJournal />
                 <UtilityTimer />
            </div>

            <div className="bg-surface p-6 rounded-xl shadow-md space-y-4 border border-accent transition-shadow hover:shadow-lg">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-text-primary">Wellness Log</h2>
                    <button onClick={() => setIsLogModalOpen(true)} className={`flex items-center bg-primary/20 text-primary py-2 px-4 rounded-md font-semibold hover:bg-primary/30 transition-transform hover:scale-105 ${!todaysLog ? 'animate-pulse-sm' : ''}`}>
                        <PlusIcon className="w-5 h-5 mr-2" />
                        {todaysLog ? 'Edit Today\'s Log' : 'Log Today'}
                    </button>
                </div>
                {chartData.length > 0 ? (
                     <ResponsiveContainer width="100%" height={300}>
                        <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis dataKey="date" tick={{ fill: '#475569', fontSize: 12 }} />
                            <YAxis yAxisId="left" orientation="left" stroke="#10b981" label={{ value: 'Sleep Hours', angle: -90, position: 'insideLeft', fill: '#475569' }} />
                            <YAxis yAxisId="right" orientation="right" stroke="#3b82f6" domain={[0, 100]} label={{ value: 'Efficiency / Mood', angle: 90, position: 'insideRight', fill: '#475569' }} unit="%" />
                            <Tooltip formatter={(value: number, name: string, props: any) => {
                                if (name === 'Mood (Scaled)') {
                                    return [`${props.payload.Mood} / 5`, 'Mood'];
                                }
                                if (name === 'Efficiency (%)') {
                                    return [`${value}%`, 'Efficiency'];
                                }
                                return [value, name];
                            }} />
                            <Legend wrapperStyle={{ color: '#1e3a8a' }} />
                            <Bar yAxisId="left" dataKey="Sleep Hours" fill="#10b981" barSize={20} />
                            <Line yAxisId="right" type="monotone" dataKey="Efficiency (%)" stroke="#3b82f6" strokeWidth={2} name="Efficiency"/>
                            <Line yAxisId="right" type="monotone" dataKey={(v) => v.Mood * 20} stroke="#ef4444" strokeWidth={2} name="Mood (Scaled)" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                        </ComposedChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-center text-text-secondary py-8">Log your wellness for a few days to see your trends here.</p>
                )}
            </div>
            
            <div className="bg-surface p-6 rounded-xl shadow-md space-y-4 border border-accent transition-shadow hover:shadow-lg">
                <div className="flex items-center space-x-2">
                    <PencilSquareIcon className="w-6 h-6 text-primary" />
                    <h2 className="text-2xl font-bold text-text-primary">My Reflections & Notes</h2>
                </div>
                <p className="text-text-secondary">
                    Use this space to write down your thoughts, reflections, or important formulas.
                </p>
                <textarea
                    value={notes}
                    onChange={handleNotesChange}
                    className="w-full h-80 p-4 border border-accent rounded-md bg-background text-text-primary focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-300"
                    placeholder="Start writing your notes here..."
                />
                <div className="flex items-center justify-end space-x-4">
                    <p className={`text-sm text-success transition-opacity duration-500 ${showSaved ? 'opacity-100' : 'opacity-0'}`}>
                        Saved!
                    </p>
                    <button
                        onClick={handleSaveNotes}
                        disabled={isSaving}
                        className="bg-primary text-white py-2 px-6 rounded-md font-semibold hover:bg-primary-light transition-all duration-300 disabled:bg-accent disabled:scale-100 hover:scale-105"
                    >
                        {isSaving ? 'Saving...' : 'Save Notes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Notes;