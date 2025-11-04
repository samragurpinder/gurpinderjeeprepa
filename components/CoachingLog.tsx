import React, { useState, useContext, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { UserContext } from '../App';
import { CoachingLog, SubjectName, User, CoachingLecture, CoachingTestActivity, CoachingLogActivity, Doubt, DailyPlanTask, TopicStatus, CoachingOtherActivity, DailyPlan } from '../types';
import { PlusIcon, XMarkIcon, PencilIcon, TrashIcon, BuildingLibraryIcon, AcademicCapIcon, BookOpenIcon, SparklesIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';

// --- Helper Functions ---
const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};
const formatDateToDisplay = (dateStr: string): string => {
    const date = new Date(`${dateStr}T00:00:00`);
    return date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};
const formatTimeToAMPM = (time: string): string => {
    if (!time || !time.includes(':')) return '';
    const [hour, minute] = time.split(':').map(Number);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${String(formattedHour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${ampm}`;
};

// --- Reusable Modal ---
const Modal: React.FC<{ children: React.ReactNode, onClose: () => void, title: string, maxWidth?: string }> = ({ children, onClose, title, maxWidth = 'max-w-2xl' }) => {
    React.useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = 'auto'; };
    }, []);

    return ReactDOM.createPortal(
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className={`bg-surface rounded-xl shadow-2xl w-full ${maxWidth} p-6 relative max-h-[90vh] flex flex-col`} onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-text-primary mb-4 flex-shrink-0">{title}</h2>
                <button onClick={onClose} className="absolute top-4 right-4 text-text-secondary hover:text-primary transition-transform hover:rotate-90"><XMarkIcon className="w-6 h-6" /></button>
                <div className="overflow-y-auto pr-2 -mr-2 flex-grow">
                    {children}
                </div>
            </div>
        </div>,
        document.getElementById('popover-root')!
    );
};

// --- Form Modals ---
const LectureFormModal: React.FC<{
    onClose: () => void;
    onSave: (lecture: Omit<CoachingLecture, 'id' | 'type'>) => void;
    initialLecture?: CoachingLecture;
}> = ({ onClose, onSave, initialLecture }) => {
    const { user, updateUser } = useContext(UserContext);
    const [form, setForm] = useState({
        startTime: initialLecture?.startTime || '09:00',
        endTime: initialLecture?.endTime || '10:30',
        subject: initialLecture?.subject || 'Physics' as SubjectName,
        teacher: initialLecture?.teacher || '',
        category: initialLecture?.category || 'Combined' as CoachingLecture['category'],
        chapter: initialLecture?.chapter || '',
        subtopicsTaught: initialLecture?.subtopicsTaught || [] as string[],
        remarks: initialLecture?.remarks || '',
        rating: initialLecture?.rating || 3,
        homework: initialLecture?.homework || '',
        doubts: initialLecture?.doubts || '',
    });
    const [newTeacher, setNewTeacher] = useState('');
    const [showNewTeacherInput, setShowNewTeacherInput] = useState(false);
    
    const chaptersForSubject = useMemo(() => {
        if (!user) return [];
        const subjectData = user.topics[form.subject.toLowerCase() as keyof typeof user.topics];
        return 'chapters' in subjectData ? subjectData.chapters : subjectData.sections.flatMap(s => s.chapters);
    }, [user, form.subject]);

    const subtopicsForChapter = useMemo(() => {
        return chaptersForSubject.find(c => c.name === form.chapter)?.majorTopics.flatMap(mt => mt.subtopics.map(st => st.name)) || [];
    }, [chaptersForSubject, form.chapter]);

    const handleTeacherChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        if (value === 'add_new') {
            setShowNewTeacherInput(true);
            setForm(f => ({ ...f, teacher: '' }));
        } else {
            setShowNewTeacherInput(false);
            setForm(f => ({ ...f, teacher: value }));
        }
    };
    
    const handleAddNewTeacher = () => {
        if (newTeacher.trim() && !user?.teachers.includes(newTeacher.trim())) {
            updateUser(prev => ({ ...prev!, teachers: [...prev!.teachers, newTeacher.trim()] }));
            setForm(f => ({ ...f, teacher: newTeacher.trim() }));
            setShowNewTeacherInput(false);
            setNewTeacher('');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(form);
    };

    const inputStyle = "w-full p-2 bg-background rounded-md text-text-secondary border border-accent focus:outline-none focus:ring-2 focus:ring-primary";

    return (
        <Modal onClose={onClose} title={initialLecture ? 'Edit Coaching Lecture' : 'Add Coaching Lecture'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div><label>Start Time</label><input type="time" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} className={inputStyle} /></div>
                    <div><label>End Time</label><input type="time" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} className={inputStyle} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label>Subject</label><select value={form.subject} onChange={e => setForm({...form, subject: e.target.value as SubjectName})} className={inputStyle}><option>Physics</option><option>Chemistry</option><option>Math</option></select></div>
                    <div><label>Category</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value as any})} className={inputStyle}><option>Combined</option><option>Theory</option><option>Concepts</option><option>Questions</option><option>Doubt</option><option>Motivation/Strategies</option><option>Other</option></select></div>
                </div>
                <div>
                    <label>Teacher</label>
                    {!showNewTeacherInput ? (
                        <select value={form.teacher} onChange={handleTeacherChange} className={inputStyle}>
                            <option value="">Select Teacher</option>
                            {user?.teachers.map(t => <option key={t} value={t}>{t}</option>)}
                            <option value="add_new">-- Add New Teacher --</option>
                        </select>
                    ) : (
                        <div className="flex gap-2"><input type="text" value={newTeacher} onChange={e => setNewTeacher(e.target.value)} className={inputStyle} autoFocus /><button type="button" onClick={handleAddNewTeacher} className="px-4 py-2 bg-primary text-white rounded-md">Add</button></div>
                    )}
                </div>
                <div><label>Chapter</label><select value={form.chapter} onChange={e => setForm({...form, chapter: e.target.value, subtopicsTaught: []})} className={inputStyle} required><option value="">Select Chapter</option>{chaptersForSubject.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}</select></div>
                {subtopicsForChapter.length > 0 && <div><label>Subtopics Taught</label><div className="max-h-32 overflow-y-auto grid grid-cols-2 gap-1 p-2 bg-background rounded-md">{subtopicsForChapter.map(st => <label key={st} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.subtopicsTaught.includes(st)} onChange={e => setForm(f => ({ ...f, subtopicsTaught: e.target.checked ? [...f.subtopicsTaught, st] : f.subtopicsTaught.filter(s => s !== st) }))} />{st}</label>)}</div></div>}
                <div><label>Remarks</label><textarea value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} className={inputStyle + " h-20"} /></div>
                <div><label>Homework</label><textarea value={form.homework} onChange={e => setForm({...form, homework: e.target.value})} className={inputStyle + " h-20"} placeholder="This will be added to the next day's to-do list." /></div>
                <div><label>Doubts from this Class</label><textarea value={form.doubts} onChange={e => setForm({...form, doubts: e.target.value})} className={inputStyle + " h-20"} placeholder="Each line will be added as a separate doubt in your journal." /></div>
                <div><label>Rating</label><div className="flex items-center gap-1">{[1,2,3,4,5].map(r => <StarIcon key={r} onClick={() => setForm({...form, rating: r})} className={`w-8 h-8 cursor-pointer ${r <= form.rating ? 'text-amber-400' : 'text-gray-300'}`} />)}</div></div>
                <button type="submit" className="w-full bg-primary text-white py-2 rounded-md font-semibold">Save Lecture</button>
            </form>
        </Modal>
    )
}

const TestLogModal: React.FC<{
    onClose: () => void;
    onSave: (test: Omit<CoachingTestActivity, 'id'|'type'>) => void;
}> = ({ onClose, onSave }) => {
    const { user } = useContext(UserContext);
    const [source, setSource] = useState('custom'); // 'upcoming', 'history', 'custom'
    const [selectedTestId, setSelectedTestId] = useState('');
    const [customTestName, setCustomTestName] = useState('');
    const [startTime, setStartTime] = useState('14:00');
    const [endTime, setEndTime] = useState('17:00');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const testName = source === 'custom' ? customTestName : user?.upcomingTests.find(t => t.id === selectedTestId)?.name || user?.tests.find(t => t.id === selectedTestId)?.name || 'Test';
        if (!testName) return;

        onSave({
            upcomingTestId: source === 'upcoming' ? selectedTestId : null,
            testResultId: source === 'history' ? selectedTestId : null,
            testName,
            startTime, endTime
        });
    };

    return (
        <Modal onClose={onClose} title="Log Coaching Test" maxWidth="max-w-lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                    <div><label>Start Time</label><input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full p-2 bg-background rounded-md" /></div>
                    <div><label>End Time</label><input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full p-2 bg-background rounded-md" /></div>
                </div>
                <div>
                    <label>Test Source</label>
                    <select value={source} onChange={e => {setSource(e.target.value); setSelectedTestId('')}} className="w-full p-2 bg-background rounded-md">
                        <option value="custom">Custom Test Name</option>
                        <option value="upcoming">From Upcoming Tests</option>
                        <option value="history">From Test History</option>
                    </select>
                </div>
                {source === 'upcoming' && user?.upcomingTests && <select value={selectedTestId} onChange={e=>setSelectedTestId(e.target.value)} className="w-full p-2 bg-background rounded-md"><option value="">Select an upcoming test...</option>{user.upcomingTests.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>}
                {source === 'history' && user?.tests && <select value={selectedTestId} onChange={e=>setSelectedTestId(e.target.value)} className="w-full p-2 bg-background rounded-md"><option value="">Select from test history...</option>{user.tests.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>}
                {source === 'custom' && <input type="text" placeholder="e.g., Surprise Quiz" value={customTestName} onChange={e=>setCustomTestName(e.target.value)} className="w-full p-2 bg-background rounded-md" />}
                <button type="submit" className="w-full bg-primary text-white py-2 rounded-md font-semibold">Log Test</button>
            </form>
        </Modal>
    )
};

const OtherActivityModal: React.FC<{
    onClose: () => void;
    onSave: (activity: Omit<CoachingOtherActivity, 'id'|'type'>) => void;
}> = ({ onClose, onSave }) => {
    const [description, setDescription] = useState('');
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('17:00');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(!description) return;
        onSave({description, startTime, endTime});
    };

    return (
         <Modal onClose={onClose} title="Log Other Activity" maxWidth="max-w-md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div><label>Description</label><input type="text" placeholder="e.g., Holiday, Celebration" value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2 bg-background rounded-md" required/></div>
                <div className="grid grid-cols-2 gap-4">
                    <div><label>Start Time</label><input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full p-2 bg-background rounded-md"/></div>
                    <div><label>End Time</label><input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full p-2 bg-background rounded-md"/></div>
                </div>
                <button type="submit" className="w-full bg-primary text-white py-2 rounded-md font-semibold">Log Activity</button>
            </form>
         </Modal>
    );
};


const CoachingLog: React.FC = () => {
    const { user, updateUser } = useContext(UserContext);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [activityTypeToLog, setActivityTypeToLog] = useState< 'lecture' | 'test' | 'other' | null>(null);
    const [activityToEdit, setActivityToEdit] = useState<CoachingLogActivity | null>(null);

    const selectedDateString = useMemo(() => formatDate(selectedDate), [selectedDate]);
    const currentLog = useMemo(() => user?.coachingLogs.find(l => l.date === selectedDateString), [user?.coachingLogs, selectedDateString]);
    
    const handleSaveActivity = (activityData: Omit<CoachingLogActivity, 'id' | 'type'>, type: 'lecture' | 'test' | 'other') => {
        updateUser(prev => {
            if (!prev) return prev;

            const updatedUser = JSON.parse(JSON.stringify(prev));

            const newActivity: CoachingLogActivity = { ...activityData, type, id: activityToEdit?.id || Date.now().toString() } as CoachingLogActivity;

            let logForToday = updatedUser.coachingLogs.find((l: CoachingLog) => l.date === selectedDateString);
            if (!logForToday) {
                logForToday = { date: selectedDateString, activities: [], motivation: 3 };
                updatedUser.coachingLogs.push(logForToday);
            }

            if (activityToEdit) {
                const activityIndex = logForToday.activities.findIndex((a: CoachingLogActivity) => a.id === activityToEdit.id);
                if (activityIndex > -1) {
                    logForToday.activities[activityIndex] = newActivity;
                }
            } else {
                logForToday.activities.push(newActivity);
            }

            if (type === 'lecture') {
                const lectureData = activityData as Omit<CoachingLecture, 'id' | 'type'>;
                if (lectureData.homework.trim()) {
                    const tomorrow = new Date(selectedDate); tomorrow.setDate(tomorrow.getDate() + 1);
                    const tomorrowString = formatDate(tomorrow);
                    let tomorrowPlan = updatedUser.dailyPlans.find((p: DailyPlan) => p.date === tomorrowString);
                    if (!tomorrowPlan) {
                        tomorrowPlan = { date: tomorrowString, subjectPlans: { Physics: [], Chemistry: [], Math: [] }, schedule: [], tasks: [], isReviewed: false, wakeUpTime: '06:00', sleepTime: '23:00', questionsSolved: [] };
                        updatedUser.dailyPlans.push(tomorrowPlan);
                    }
                    const homeworkTask: DailyPlanTask = { id: `hw-${newActivity.id}`, text: `HW from ${lectureData.teacher}'s class: ${lectureData.homework}`, status: 'Pending' };
                    if (!tomorrowPlan.tasks.some((t: DailyPlanTask) => t.text === homeworkTask.text)) { tomorrowPlan.tasks.push(homeworkTask); }
                }
                if (lectureData.doubts.trim()) {
                    const doubtEntries = lectureData.doubts.trim().split('\n').filter((d: string) => d.trim());
                    doubtEntries.forEach((d: string) => {
                        const newDoubt: Doubt = { id: Date.now().toString() + d, subject: lectureData.subject, topic: lectureData.chapter, description: d, date: selectedDateString, status: 'Still Confusing', context: `From ${lectureData.teacher}'s class on ${lectureData.chapter}` };
                        updatedUser.doubts.push(newDoubt);
                    });
                }
                if (lectureData.subtopicsTaught.length > 0) {
                    const subjectData = updatedUser.topics[lectureData.subject.toLowerCase() as keyof typeof updatedUser.topics];
                    const chapters = 'chapters' in subjectData ? subjectData.chapters : subjectData.sections.flatMap((s: any) => s.chapters);
                    const chapter = chapters.find((c: any) => c.name === lectureData.chapter);
                    if (chapter) {
                        chapter.majorTopics.forEach((mt: any) => mt.subtopics.forEach((st: any) => {
                            if (lectureData.subtopicsTaught.includes(st.name) && st.coachingStatus === TopicStatus.NotStarted) {
                                st.coachingStatus = TopicStatus.InProgress;
                            }
                        }));
                    }
                }
            }

            updatedUser.coachingLogs.sort((a: CoachingLog, b: CoachingLog) => new Date(a.date).getTime() - new Date(b.date).getTime());
            updatedUser.dailyPlans.sort((a: DailyPlan, b: DailyPlan) => new Date(a.date).getTime() - new Date(b.date).getTime());

            return updatedUser;
        });

        setActivityTypeToLog(null);
        setActivityToEdit(null);
    };

    const handleDeleteActivity = (id: string) => {
        updateUser(prev => {
            if (!prev) return prev;
            const updatedUser = JSON.parse(JSON.stringify(prev));
            const log = updatedUser.coachingLogs.find((l: CoachingLog) => l.date === selectedDateString);
            if (log) {
                log.activities = log.activities.filter((a: CoachingLogActivity) => a.id !== id);
            }
            return updatedUser;
        });
    };

    const handleMotivationChange = (motivation: number) => {
        updateUser(prev => {
            if (!prev) return prev;
            const updatedUser = JSON.parse(JSON.stringify(prev));
            let log = updatedUser.coachingLogs.find((l: CoachingLog) => l.date === selectedDateString);
            if (log) {
                log.motivation = motivation;
            } else {
                log = { date: selectedDateString, activities: [], motivation: motivation };
                updatedUser.coachingLogs.push(log);
                updatedUser.coachingLogs.sort((a: CoachingLog, b: CoachingLog) => new Date(a.date).getTime() - new Date(b.date).getTime());
            }
            return updatedUser;
        });
    };

    const motivationEmojis = ['❓', '😞', '😐', '🙂', '😊', '😄'];

    return (
        <div className="space-y-6">
            {activityTypeToLog === 'lecture' && <LectureFormModal onClose={() => { setActivityTypeToLog(null); setActivityToEdit(null); }} onSave={(data) => handleSaveActivity(data, 'lecture')} initialLecture={activityToEdit as CoachingLecture} />}
            {activityTypeToLog === 'test' && <TestLogModal onClose={() => setActivityTypeToLog(null)} onSave={(data) => handleSaveActivity(data, 'test')} />}
            {activityTypeToLog === 'other' && <OtherActivityModal onClose={() => setActivityTypeToLog(null)} onSave={(data) => handleSaveActivity(data, 'other')} />}

            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div className="flex items-center space-x-3">
                    <BuildingLibraryIcon className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
                    <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">Coaching Log</h1>
                </div>
                <div className="flex items-center justify-end space-x-2 w-full md:w-auto">
                    <input type="date" value={selectedDateString} onChange={e => setSelectedDate(new Date(e.target.value + 'T00:00:00'))} className="p-2 bg-surface border border-accent rounded-md w-full sm:w-auto"/>
                    <button onClick={() => setSelectedDate(new Date())} className="text-sm font-semibold px-3 py-2 bg-accent rounded-md hover:bg-primary/20 whitespace-nowrap">Today</button>
                </div>
            </div>

            <div className="bg-surface p-6 rounded-xl shadow-lg border border-accent">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4">
                    <h2 className="text-xl sm:text-2xl font-semibold text-text-primary text-center sm:text-left">{formatDateToDisplay(selectedDateString)}</h2>
                    <div className="flex flex-wrap justify-center sm:justify-end items-center gap-2">
                         <button onClick={() => setActivityTypeToLog('lecture')} className="flex items-center bg-primary/20 text-primary p-2 sm:py-2 sm:px-3 rounded-md font-semibold hover:bg-primary/30 text-sm">
                            <BookOpenIcon className="w-5 h-5 sm:mr-1" /> <span className="hidden sm:inline">Log Lecture</span>
                         </button>
                         <button onClick={() => setActivityTypeToLog('test')} className="flex items-center bg-indigo-500/20 text-indigo-500 p-2 sm:py-2 sm:px-3 rounded-md font-semibold hover:bg-indigo-500/30 text-sm">
                            <AcademicCapIcon className="w-5 h-5 sm:mr-1" /> <span className="hidden sm:inline">Log Test</span>
                         </button>
                         <button onClick={() => setActivityTypeToLog('other')} className="flex items-center bg-purple-500/20 text-purple-500 p-2 sm:py-2 sm:px-3 rounded-md font-semibold hover:bg-purple-500/30 text-sm">
                            <SparklesIcon className="w-5 h-5 sm:mr-1" /> <span className="hidden sm:inline">Log Other</span>
                         </button>
                    </div>
                </div>

                <div className="space-y-4">
                    {currentLog?.activities.map(activity => (
                        <div key={activity.id} className="bg-background p-4 rounded-lg">
                            {activity.type === 'lecture' && (
                                <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1"><BookOpenIcon className="w-5 h-5 text-primary" /><span className="font-bold">{activity.subject}: {activity.chapter}</span></div>
                                        <p className="text-sm text-text-secondary">w/ {activity.teacher} ({formatTimeToAMPM(activity.startTime)} - {formatTimeToAMPM(activity.endTime)})</p>
                                        <p className="text-sm text-text-secondary">Topics: {activity.subtopicsTaught.join(', ') || 'N/A'}</p>
                                        {activity.remarks && <p className="text-sm italic mt-1">"{activity.remarks}"</p>}
                                    </div>
                                    <div className="flex flex-col items-start sm:items-end gap-2 mt-2 sm:mt-0">
                                        <div className="flex">{[1,2,3,4,5].map(r => <StarIcon key={r} className={`w-5 h-5 ${r <= activity.rating ? 'text-amber-400' : 'text-gray-300'}`} />)}</div>
                                        <div className="flex gap-2">
                                            <button onClick={() => { setActivityToEdit(activity); setActivityTypeToLog('lecture'); }} className="text-secondary hover:text-primary"><PencilIcon className="w-4 h-4" /></button>
                                            <button onClick={() => handleDeleteActivity(activity.id)} className="text-secondary hover:text-danger"><TrashIcon className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                </div>
                            )}
                             {activity.type === 'test' && (
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1"><AcademicCapIcon className="w-5 h-5 text-indigo-500" /><span className="font-bold">Test: {activity.testName}</span></div>
                                        <p className="text-sm text-text-secondary">{formatTimeToAMPM(activity.startTime)} - {formatTimeToAMPM(activity.endTime)}</p>
                                    </div>
                                    <div className="flex gap-2 self-end sm:self-center">
                                        <button className="text-secondary hover:text-danger" onClick={() => handleDeleteActivity(activity.id)}><TrashIcon className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            )}
                             {activity.type === 'other' && (
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1"><SparklesIcon className="w-5 h-5 text-purple-500" /><span className="font-bold">{activity.description}</span></div>
                                        <p className="text-sm text-text-secondary">{formatTimeToAMPM(activity.startTime)} - {formatTimeToAMPM(activity.endTime)}</p>
                                    </div>
                                    <div className="flex gap-2 self-end sm:self-center">
                                        <button className="text-secondary hover:text-danger" onClick={() => handleDeleteActivity(activity.id)}><TrashIcon className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    {!currentLog || currentLog.activities.length === 0 && <p className="text-center text-text-secondary py-8">No coaching activities logged for this day.</p>}
                </div>

                <div className="mt-6 pt-4 border-t border-accent">
                    <label className="text-lg font-semibold text-text-primary">Overall Motivation Today</label>
                    <div className="flex items-center justify-around mt-2">
                        {[1,2,3,4,5].map(m => (
                            <button key={m} onClick={() => handleMotivationChange(m)} className={`text-4xl p-2 rounded-full transition-transform hover:scale-125 ${currentLog?.motivation === m ? 'bg-primary/20 scale-125' : ''}`}>
                                {motivationEmojis[m]}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CoachingLog;
