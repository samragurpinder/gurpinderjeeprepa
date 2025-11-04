import React, { useState, useContext, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { UserContext } from '../App';
import { Lecture, SubjectName, User } from '../types';
import { PlusIcon, XMarkIcon, PlayCircleIcon, PencilIcon, TrashIcon, LinkIcon } from '@heroicons/react/24/outline';

const formatDateToDDMMYYYY = (date: Date | string): string => {
    const d = typeof date === 'string' && !date.includes('T') ? new Date(`${date}T00:00:00`) : new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
};

const getYoutubeVideoId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};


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

const LectureFormModal: React.FC<{
    onClose: () => void;
    initialLecture?: Lecture;
}> = ({ onClose, initialLecture }) => {
    const { user, updateUser } = useContext(UserContext);
    const [url, setUrl] = useState(initialLecture?.url || '');
    const [embedCode, setEmbedCode] = useState('');
    const [title, setTitle] = useState(initialLecture?.title || '');
    const [subject, setSubject] = useState<SubjectName>(initialLecture?.subject || 'Physics');
    const [chapter, setChapter] = useState(initialLecture?.chapter || '');
    const [category, setCategory] = useState<'Question Practice' | 'Theory' | 'Concepts' | 'Other'>(initialLecture?.category || 'Theory');
    const [error, setError] = useState('');

    const chaptersForSubject = useMemo(() => {
        if (!user) return [];
        const subjectData = user.topics[subject.toLowerCase() as keyof typeof user.topics];
        return 'chapters' in subjectData ? subjectData.chapters.map(c => c.name) : subjectData.sections.flatMap(s => s.chapters).map(c => c.name);
    }, [user, subject]);
    
    React.useEffect(() => {
        setChapter(''); // Reset chapter when subject changes
    }, [subject]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        let videoId: string | null = null;
        let finalUrl = url;

        if (embedCode.trim()) {
            const srcMatch = embedCode.match(/src="([^"]+)"/);
            if (srcMatch && srcMatch[1]) {
                finalUrl = srcMatch[1];
                videoId = getYoutubeVideoId(finalUrl);
            }
        } else if (url.trim()) {
            videoId = getYoutubeVideoId(url.trim());
        }
        
        if (!videoId) {
            setError('Invalid YouTube URL or Embed Code. Please provide a valid video link.');
            return;
        }
        if (!title.trim() || !chapter) {
             setError('Title and chapter are required.');
            return;
        }

        const lectureData: Omit<Lecture, 'id' | 'dateAdded'> = {
            title, url: finalUrl, videoId, subject, chapter, category
        };

        updateUser(prev => {
            if (!prev) return prev;
            if (initialLecture) { // Editing
                return { ...prev, lectures: prev.lectures.map(l => l.id === initialLecture.id ? { ...l, ...lectureData } : l) };
            } else { // Adding
                const newLecture: Lecture = { ...lectureData, id: Date.now().toString(), dateAdded: new Date().toISOString() };
                return { ...prev, lectures: [newLecture, ...prev.lectures] };
            }
        });

        onClose();
    };
    
    const inputStyle = "w-full p-2 bg-background rounded-md text-text-secondary border border-accent focus:outline-none focus:ring-2 focus:ring-primary";

    return (
        <Modal onClose={onClose} title={initialLecture ? 'Edit Lecture' : 'Add New Lecture'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="text-sm font-medium text-text-primary">YouTube URL</label>
                    <input type="text" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." className={inputStyle} />
                </div>
                <div className="text-center text-sm text-text-secondary">OR</div>
                <div>
                    <label className="text-sm font-medium text-text-primary">Paste Embed Code</label>
                    <textarea value={embedCode} onChange={e => setEmbedCode(e.target.value)} placeholder='<iframe width="..." height="..." src="..."></iframe>' className={`${inputStyle} h-24`}></textarea>
                </div>
                 <div>
                    <label className="text-sm font-medium text-text-primary">Lecture Title</label>
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Kinematics in One Shot" className={inputStyle} required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-medium text-text-primary">Subject</label>
                        <select value={subject} onChange={e => setSubject(e.target.value as SubjectName)} className={inputStyle}>
                            <option value="Physics">Physics</option><option value="Chemistry">Chemistry</option><option value="Math">Math</option>
                        </select>
                    </div>
                     <div>
                        <label className="text-sm font-medium text-text-primary">Category</label>
                        <select value={category} onChange={e => setCategory(e.target.value as any)} className={inputStyle}>
                            <option value="Theory">Theory</option><option value="Question Practice">Question Practice</option><option value="Concepts">Concepts</option><option value="Other">Other</option>
                        </select>
                    </div>
                </div>
                 <div>
                    <label className="text-sm font-medium text-text-primary">Chapter</label>
                    <select value={chapter} onChange={e => setChapter(e.target.value)} className={inputStyle} required>
                        <option value="">Select a chapter...</option>
                        {chaptersForSubject.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                {error && <p className="text-sm text-danger text-center">{error}</p>}
                <button type="submit" className="w-full bg-primary text-white py-2 rounded-md font-semibold hover:bg-primary-light">{initialLecture ? 'Save Changes' : 'Add Lecture'}</button>
            </form>
        </Modal>
    );
};


const Lectures: React.FC = () => {
    const { user, updateUser } = useContext(UserContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [lectureToEdit, setLectureToEdit] = useState<Lecture | null>(null);
    const [lectureToDelete, setLectureToDelete] = useState<Lecture | null>(null);

    const sortedLectures = useMemo(() => {
        if (!user?.lectures) return [];
        return [...user.lectures].sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime());
    }, [user?.lectures]);

    const recentLectures = sortedLectures.slice(0, 3);
    const allOtherLectures = sortedLectures.slice(3);

    const handleDelete = () => {
        if (!lectureToDelete) return;
        updateUser(prev => {
            if (!prev) return prev;
            // Also remove from any daily plans
            const updatedPlans = prev.dailyPlans.map(plan => ({
                ...plan,
                schedule: plan.schedule.map(slot => slot.plannedTopicId === `lecture-${lectureToDelete.id}` ? { ...slot, plannedTopicId: null, subject: null } : slot)
            }));
            return { ...prev, lectures: prev.lectures.filter(l => l.id !== lectureToDelete.id), dailyPlans: updatedPlans };
        });
        setLectureToDelete(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                    <PlayCircleIcon className="w-10 h-10 text-primary" />
                    <h1 className="text-3xl font-bold text-text-primary">Lectures</h1>
                </div>
                <button onClick={() => { setLectureToEdit(null); setIsModalOpen(true); }} className="flex items-center bg-primary/20 text-primary py-2 px-4 rounded-md font-semibold hover:bg-primary/30 transition-transform hover:scale-105">
                    <PlusIcon className="w-5 h-5 mr-2" /> Add Lecture
                </button>
            </div>

            {isModalOpen && <LectureFormModal onClose={() => setIsModalOpen(false)} initialLecture={lectureToEdit || undefined} />}
            {lectureToDelete && (
                <Modal onClose={() => setLectureToDelete(null)} title="Confirm Deletion" maxWidth="max-w-md">
                    <p>Are you sure you want to delete the lecture "{lectureToDelete.title}"? This cannot be undone.</p>
                    <div className="flex justify-end gap-2 mt-4">
                        <button onClick={() => setLectureToDelete(null)} className="px-4 py-2 bg-accent rounded-md">Cancel</button>
                        <button onClick={handleDelete} className="px-4 py-2 bg-danger text-white rounded-md">Delete</button>
                    </div>
                </Modal>
            )}

            <div className="bg-surface p-6 rounded-xl shadow-lg border border-accent">
                <h2 className="text-2xl font-semibold text-text-primary mb-4">Recent Lectures</h2>
                {recentLectures.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {recentLectures.map((lecture, index) => (
                            <div key={lecture.id} className="bg-background p-4 rounded-lg animate-slide-in-up" style={{ animationDelay: `${index * 100}ms`, opacity: 0 }}>
                                <div className="aspect-video mb-3 rounded-md overflow-hidden"><iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${lecture.videoId}`} title={lecture.title} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe></div>
                                <h3 className="font-bold text-text-primary truncate">{lecture.title}</h3>
                                <p className="text-sm text-text-secondary">{lecture.subject} - {lecture.chapter}</p>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/20 text-primary">{lecture.category}</span>
                                    <div className="flex gap-2">
                                        <button onClick={() => { setLectureToEdit(lecture); setIsModalOpen(true);}} className="text-text-secondary/60 hover:text-primary"><PencilIcon className="w-4 h-4" /></button>
                                        <button onClick={() => setLectureToDelete(lecture)} className="text-text-secondary/60 hover:text-danger"><TrashIcon className="w-4 h-4" /></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : <p className="text-center text-text-secondary py-8">Your 3 most recently added lectures will appear here.</p>}
            </div>

            <div className="bg-surface p-6 rounded-xl shadow-lg border border-accent">
                <h2 className="text-2xl font-semibold text-text-primary mb-4">All Lectures</h2>
                {allOtherLectures.length > 0 ? (
                     <div className="space-y-3">
                        {allOtherLectures.map(lecture => (
                            <div key={lecture.id} className="bg-background p-3 rounded-lg flex flex-col md:flex-row justify-between md:items-center gap-3">
                                <div className="flex-grow">
                                    <p className="font-semibold text-text-primary">{lecture.title}</p>
                                    <p className="text-sm text-text-secondary">{lecture.subject} - {lecture.chapter}</p>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                     <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/20 text-primary">{lecture.category}</span>
                                     <div className="flex gap-2">
                                        <a href={lecture.url} target="_blank" rel="noopener noreferrer" className="text-text-secondary/60 hover:text-primary"><LinkIcon className="w-4 h-4" /></a>
                                        <button onClick={() => { setLectureToEdit(lecture); setIsModalOpen(true);}} className="text-text-secondary/60 hover:text-primary"><PencilIcon className="w-4 h-4" /></button>
                                        <button onClick={() => setLectureToDelete(lecture)} className="text-text-secondary/60 hover:text-danger"><TrashIcon className="w-4 h-4" /></button>
                                     </div>
                                </div>
                            </div>
                        ))}
                     </div>
                ) : recentLectures.length > 0 ? <p className="text-center text-text-secondary py-8">Your other lectures will appear here.</p> : <p className="text-center text-text-secondary py-8">Add your first lecture to get started!</p>}
            </div>
        </div>
    );
};

export default Lectures;