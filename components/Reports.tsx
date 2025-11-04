import React, { useState, useContext, useMemo } from 'react';
import { UserContext } from '../App';
import { DailyPlan, TestResult, WellnessLog, SubjectName, PlannedTopic, HourlySlot, QuestionsSolvedLog, Chapter, StudyChallenge, Lecture, CoachingLog, CoachingLecture, CoachingLogActivity, CoachingTestActivity, User } from '../types';
import { DocumentTextIcon, PrinterIcon, ClockIcon, PresentationChartLineIcon, MoonIcon, FaceSmileIcon, BookOpenIcon, ClipboardDocumentCheckIcon, SparklesIcon, CalendarDaysIcon, CheckCircleIcon, DocumentArrowDownIcon, HashtagIcon, TrophyIcon, ChartPieIcon, AcademicCapIcon, BuildingLibraryIcon, BeakerIcon, CalculatorIcon, StarIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';


// --- New Type Definitions for Advanced Reports ---
interface ReportHourlySlot extends HourlySlot {
    activityName: string;
    activityType: 'topic' | 'task' | 'activity' | 'free' | 'lecture' | 'coaching';
}

interface DailyBreakdownItem {
    date: string;
    studyHours: number;
    coachingHours: number;
    efficiency: number | null;
    completedTopics: { subject: SubjectName; name: string }[];
    topicsStudied: string[];
    completedTasks: string[];
    schedule: ReportHourlySlot[];
    wellness: WellnessLog | null;
    dailyMood: number | null;
    questionsSolved: QuestionsSolvedLog[];
    coachingActivities: CoachingLogActivity[];
};

interface ChapterwiseMetrics {
    [chapterName: string]: {
        subject: SubjectName;
        questions: { Basic: number, Mains: number, Advanced: number };
        totalQuestions: number;
        hours: number;
        tests: { id: string, name: string, score: number, totalMarks: number, date: string }[];
        studyActivities: { date: string, activity: string }[];
    }
}

interface TeacherMetrics {
    [teacherName: string]: {
        ratings: number[],
        avgRating: number,
        classCount: number,
        totalHours: number
    }
}

interface ReportData {
    title: string;
    dateRange: string;
    totalStudyHours: number;
    totalCoachingHours: number;
    avgEfficiency: number | null;
    studyHoursBySubject: { subject: SubjectName; hours: number }[];
    totalQuestionsSolved: number;
    questionsBySubject: { subject: SubjectName; count: number}[];
    questionsByType: { type: string; count: number}[];
    testsTaken: TestResult[];
    wellnessSummary: { avgMood: number | null; avgSleep: number | null };
    dailyBreakdown: DailyBreakdownItem[];
    chapterMetrics: ChapterwiseMetrics;
    teacherMetrics: TeacherMetrics;
};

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
    if (!time || !time.includes(':')) return 'Invalid Time';
    const [hour, minute] = time.split(':').map(Number);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${String(formattedHour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${ampm}`;
};
const getSubjectIcon = (subject: SubjectName) => {
    if (subject === 'Physics') return <SparklesIcon className="w-5 h-5 text-blue-500" />;
    if (subject === 'Chemistry') return <BeakerIcon className="w-5 h-5 text-green-500" />;
    return <CalculatorIcon className="w-5 h-5 text-amber-500" />;
};


// --- Analysis Components ---
const OverallAnalysis: React.FC<{ report: ReportData }> = ({ report }) => {
    return (
        <div className="space-y-8">
            <div className="page-break-avoid">
                <h3 className="text-2xl font-bold text-text-primary print-text-black mb-4 text-center">Executive Summary</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    <div className="bg-background print-bg-white p-4 rounded-lg"><p className="text-sm text-text-secondary print-text-black">Total Study Hours</p><p className="text-3xl font-bold text-primary print-text-black">{(report.totalStudyHours + report.totalCoachingHours).toFixed(1)}</p></div>
                    <div className="bg-background print-bg-white p-4 rounded-lg"><p className="text-sm text-text-secondary print-text-black">Avg. Efficiency</p><p className="text-3xl font-bold text-primary print-text-black">{report.avgEfficiency?.toFixed(0) ?? 'N/A'}%</p></div>
                    <div className="bg-background print-bg-white p-4 rounded-lg"><p className="text-sm text-text-secondary print-text-black">Questions Solved</p><p className="text-3xl font-bold text-primary print-text-black">{report.totalQuestionsSolved}</p></div>
                    <div className="bg-background print-bg-white p-4 rounded-lg"><p className="text-sm text-text-secondary print-text-black">Tests Taken</p><p className="text-3xl font-bold text-primary print-text-black">{report.testsTaken.length}</p></div>
                </div>
            </div>
            
            <div className="mt-8 page-break-avoid">
                <h3 className="text-2xl font-bold text-text-primary print-text-black mb-4 text-center">Daily Breakdown</h3>
                {report.dailyBreakdown.map(day => (
                    <div key={day.date} className="bg-background print-bg-white p-6 rounded-lg mb-6 page-break-avoid border border-accent">
                        <h4 className="text-xl font-bold text-text-primary print-text-black border-b-2 border-accent pb-2 mb-4">{formatDateToDisplay(day.date)}</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-4">
                            <div><p className="text-2xl font-bold text-primary print-text-black">{day.studyHours.toFixed(1)}</p><p className="text-sm text-text-secondary print-text-black">Self-Study (hrs)</p></div>
                            <div><p className="text-2xl font-bold text-indigo-500 print-text-black">{day.coachingHours.toFixed(1)}</p><p className="text-sm text-text-secondary print-text-black">Coaching (hrs)</p></div>
                            <div><p className="text-2xl font-bold text-green-500 print-text-black">{day.efficiency?.toFixed(0) ?? 'N/A'}%</p><p className="text-sm text-text-secondary print-text-black">Efficiency</p></div>
                            <div><p className="text-2xl font-bold text-amber-500 print-text-black">{day.questionsSolved.reduce((sum, q) => sum + q.count, 0)}</p><p className="text-sm text-text-secondary print-text-black">Questions</p></div>
                        </div>
                         {day.topicsStudied.length > 0 && <div>
                            <h5 className="font-semibold mb-1 print-text-black">Topics Studied:</h5>
                            <p className="text-sm text-text-secondary print-text-black">{day.topicsStudied.join(', ')}</p>
                         </div>}
                    </div>
                ))}
            </div>
        </div>
    );
};

// FIX: Correct component signature to accept `report` and `user` props.
const ChapterwiseAnalysis: React.FC<{ report: ReportData, user: User | null }> = ({ report, user }) => {
    const { chapterMetrics } = report;
    const [selectedSubject, setSelectedSubject] = useState<SubjectName>('Physics');
    const [selectedChapter, setSelectedChapter] = useState<string>('');
    
    const summary = useMemo(() => {
        // FIX for multiple errors: Add explicit type assertion to fix type inference on reduce/filter.
        const metrics = Object.entries(chapterMetrics) as [string, ChapterwiseMetrics[string]][];
        if (metrics.length === 0) return null;
        const mostQuestions = metrics.reduce((max, curr) => curr[1].totalQuestions > max[1].totalQuestions ? curr : max);
        const mostHours = metrics.reduce((max, curr) => curr[1].hours > max[1].hours ? curr : max);
        const mostTests = metrics.reduce((max, curr) => curr[1].tests.length > max[1].tests.length ? curr : max);
        const bestTestPerf = metrics
            .filter(m => m[1].tests.length > 0)
            .map(([name, data]) => {
                const avgPercent = data.tests.reduce((sum, t) => sum + (t.score / t.totalMarks), 0) / data.tests.length * 100;
                return { name, avgPercent };
            })
            .reduce((max, curr) => curr.avgPercent > max.avgPercent ? curr : max, { name: '', avgPercent: 0 });

        return { mostQuestions, mostHours, mostTests, bestTestPerf };
    }, [chapterMetrics]);

    const allChapters = useMemo(() => {
        if (!user) return {};
        return {
            Physics: user.topics.physics.chapters.map(c => c.name),
            Chemistry: user.topics.chemistry.sections.flatMap(s => s.chapters).map(c => c.name),
            Math: user.topics.math.chapters.map(c => c.name),
        }
    }, [user]);

    const chapterData = selectedChapter ? chapterMetrics[selectedChapter] : null;

    return (
        <div className="space-y-8">
            {summary && <div className="page-break-avoid">
                <h3 className="text-2xl font-bold text-text-primary print-text-black mb-4 text-center">Chapter Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
                    <div className="bg-background p-4 rounded-lg"><p className="font-bold text-primary text-lg">{summary.mostQuestions[0]}</p><p className="text-sm text-text-secondary">{summary.mostQuestions[1].totalQuestions} questions</p><p className="text-xs text-text-secondary">Most Questions Solved</p></div>
                    <div className="bg-background p-4 rounded-lg"><p className="font-bold text-primary text-lg">{summary.mostHours[0]}</p><p className="text-sm text-text-secondary">{summary.mostHours[1].hours.toFixed(1)} hours</p><p className="text-xs text-text-secondary">Most Time Spent</p></div>
                    <div className="bg-background p-4 rounded-lg"><p className="font-bold text-primary text-lg">{summary.mostTests[0]}</p><p className="text-sm text-text-secondary">{summary.mostTests[1].tests.length} tests</p><p className="text-xs text-text-secondary">Most Frequently Tested</p></div>
                    <div className="bg-background p-4 rounded-lg"><p className="font-bold text-primary text-lg">{summary.bestTestPerf.name}</p><p className="text-sm text-text-secondary">{summary.bestTestPerf.avgPercent.toFixed(1)}% avg score</p><p className="text-xs text-text-secondary">Best Test Performance</p></div>
                </div>
            </div>}

            <div className="page-break-avoid">
                <h3 className="text-2xl font-bold text-text-primary print-text-black mb-4 text-center">Detailed Chapter Analysis</h3>
                <div className="flex flex-wrap gap-4 p-4 bg-background rounded-lg mb-4">
                    <select value={selectedSubject} onChange={e => { setSelectedSubject(e.target.value as SubjectName); setSelectedChapter(''); }} className="p-2 bg-surface rounded-md">
                        <option>Physics</option><option>Chemistry</option><option>Math</option>
                    </select>
                    <select value={selectedChapter} onChange={e => setSelectedChapter(e.target.value)} className="p-2 bg-surface rounded-md flex-grow">
                        <option value="">-- Select a Chapter --</option>
                        {allChapters[selectedSubject]?.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                {chapterData && <div className="bg-background p-6 rounded-lg space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div className="bg-surface p-3 rounded-lg"><p className="text-sm text-text-secondary">Total Hours</p><p className="text-2xl font-bold text-primary">{chapterData.hours.toFixed(1)}</p></div>
                        <div className="bg-surface p-3 rounded-lg"><p className="text-sm text-text-secondary">Total Questions</p><p className="text-2xl font-bold text-primary">{chapterData.totalQuestions}</p></div>
                        <div className="bg-surface p-3 rounded-lg"><p className="text-sm text-text-secondary">Tests Taken</p><p className="text-2xl font-bold text-primary">{chapterData.tests.length}</p></div>
                    </div>
                    <div><h4 className="font-semibold mb-2">Question Breakdown</h4>
                        <div className="flex justify-around bg-surface p-3 rounded-lg">
                            <p>Basic: <span className="font-bold">{chapterData.questions.Basic}</span></p>
                            <p>Mains: <span className="font-bold">{chapterData.questions.Mains}</span></p>
                            <p>Advanced: <span className="font-bold">{chapterData.questions.Advanced}</span></p>
                        </div>
                    </div>
                    {chapterData.studyActivities.length > 0 && <div><h4 className="font-semibold mb-2">Study Log</h4><div className="bg-surface p-3 rounded-lg max-h-40 overflow-y-auto space-y-1">{chapterData.studyActivities.map(act => <p key={act.date} className="text-sm"><span className="font-semibold">{formatDateToDisplay(act.date)}:</span> {act.activity}</p>)}</div></div>}
                    {chapterData.tests.length > 0 && <div><h4 className="font-semibold mb-2">Test Performance</h4>
                        <div className="bg-surface p-3 rounded-lg overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr className="border-b-2"><th className="p-1">Date</th><th className="p-1">Test</th><th className="p-1">Score</th></tr></thead>
                                <tbody>{chapterData.tests.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(t => <tr key={t.id}><td className="p-1">{formatDateToDisplay(t.date).slice(4)}</td><td className="p-1">{t.name}</td><td className="p-1 font-bold">{t.score}/{t.totalMarks}</td></tr>)}</tbody>
                            </table>
                        </div>
                    </div>}
                </div>}
            </div>
        </div>
    )
};

const CoachingAnalysis: React.FC<{ report: ReportData }> = ({ report }) => {
    const sortedTeachers = useMemo(() => {
        // FIX: Add explicit type assertion to fix type inference issue with sort.
        const entries = Object.entries(report.teacherMetrics) as [string, TeacherMetrics[string]][];
        return entries.sort((a,b) => b[1].avgRating - a[1].avgRating);
    }, [report.teacherMetrics]);

    return (
        <div className="space-y-8">
            <div className="page-break-avoid">
                <h3 className="text-2xl font-bold text-text-primary print-text-black mb-4 text-center">Teacher Analysis</h3>
                <div className="bg-background p-4 rounded-lg space-y-3">
                    {sortedTeachers.map(([name, data]) => (
                        <div key={name} className="bg-surface p-3 rounded-lg">
                            <div className="flex justify-between items-center">
                                <p className="font-bold text-lg">{name}</p>
                                <div className="flex gap-1">{[1,2,3,4,5].map(r => <StarIcon key={r} className={`w-5 h-5 ${r <= data.avgRating ? 'text-amber-400' : 'text-gray-300'}`} />)}</div>
                            </div>
                            <div className="flex justify-between text-sm text-text-secondary mt-1">
                                <span>{data.classCount} classes</span>
                                <span>{data.totalHours.toFixed(1)} hours taught</span>
                                <span>{data.avgRating.toFixed(1)} avg. rating</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
             <div className="mt-8 page-break-avoid">
                <h3 className="text-2xl font-bold text-text-primary print-text-black mb-4 text-center">Coaching Activity Log</h3>
                {report.dailyBreakdown.filter(d => d.coachingActivities.length > 0).map(day => (
                    <div key={day.date} className="bg-background p-6 rounded-lg mb-6 page-break-avoid border border-accent">
                        <h4 className="text-xl font-bold text-text-primary print-text-black border-b-2 border-accent pb-2 mb-4">{formatDateToDisplay(day.date)}</h4>
                        <div className="space-y-2">
                        {day.coachingActivities.map(act => (
                            <div key={act.id} className="text-sm">
                                <p><span className="font-mono text-text-secondary w-20">{formatTimeToAMPM(act.startTime)}:</span>
                                {act.type === 'lecture' && <span className="font-semibold"> {act.subject} lecture by {act.teacher} on {act.chapter}.</span>}
                                {act.type === 'test' && <span className="font-semibold"> Test: {act.testName}.</span>}
                                {act.type === 'other' && <span className="font-semibold"> {act.description}.</span>}
                                </p>
                            </div>
                        ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
};


const Reports: React.FC = () => {
    const { user } = useContext(UserContext);
    const [startDate, setStartDate] = useState<string>(() => {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        return formatDate(d);
    });
    const [endDate, setEndDate] = useState<string>(formatDate(new Date()));
    const [report, setReport] = useState<ReportData | null>(null);
    const [activeTab, setActiveTab] = useState<'overall' | 'chapterwise' | 'coaching'>('overall');

    const generateReport = (start: string, end: string): ReportData | null => {
        if (!user) return null;
        const startDateObj = new Date(`${start}T00:00:00`);
        const endDateObj = new Date(`${end}T23:59:59`);
        const dateFilter = (item: { date: string }) => {
            const d = new Date(`${item.date}T00:00:00`);
            return d >= startDateObj && d <= endDateObj;
        };

        const plansInRange = user.dailyPlans.filter(dateFilter);
        const testsInRange = user.tests.filter(dateFilter);
        const wellnessInRange = user.wellnessLogs.filter(dateFilter);
        const coachingLogsInRange = user.coachingLogs.filter(dateFilter);

        const chapterMetrics: ChapterwiseMetrics = {};
        [...user.topics.physics.chapters, ...user.topics.chemistry.sections.flatMap(s=>s.chapters), ...user.topics.math.chapters]
            .forEach(c => chapterMetrics[c.name] = { subject: c.name.startsWith('Phy') ? 'Physics' : c.name.startsWith('Chem') ? 'Chemistry' : 'Math', questions: { Basic: 0, Mains: 0, Advanced: 0 }, totalQuestions: 0, hours: 0, tests: [], studyActivities: [] });

        const teacherMetrics: TeacherMetrics = {};
        user.teachers.forEach(t => teacherMetrics[t] = { ratings: [], avgRating: 0, classCount: 0, totalHours: 0 });

        const dailyBreakdown: DailyBreakdownItem[] = [];

        for (let d = new Date(startDateObj); d <= endDateObj; d.setDate(d.getDate() + 1)) {
            const dateString = formatDate(d);
            const plan = plansInRange.find(p => p.date === dateString);
            const coachingLog = coachingLogsInRange.find(l => l.date === dateString);
            if (!plan && !coachingLog) continue;

            let studyHours = 0, coachingHours = 0;
            const topicsStudied: string[] = [];

            coachingLog?.activities.forEach(act => {
                const s = new Date(`1970-01-01T${act.startTime}:00`);
                const e = new Date(`1970-01-01T${act.endTime}:00`);
                if (e > s) coachingHours += (e.getTime() - s.getTime()) / (1000 * 60 * 60);
                if (act.type === 'lecture') {
                    if (!teacherMetrics[act.teacher]) teacherMetrics[act.teacher] = { ratings: [], avgRating: 0, classCount: 0, totalHours: 0 };
                    teacherMetrics[act.teacher].ratings.push(act.rating);
                    teacherMetrics[act.teacher].classCount++;
                    teacherMetrics[act.teacher].totalHours += (e > s) ? (e.getTime() - s.getTime()) / (1000 * 60 * 60) : 0;
                }
            });

            plan?.schedule.forEach(slot => {
                const allPlannedTopics = [...(plan.subjectPlans.Physics || []), ...(plan.subjectPlans.Chemistry || []), ...(plan.subjectPlans.Math || [])];
                const topic = allPlannedTopics.find(t => t.id === slot.plannedTopicId);
                if (topic && slot.status === 'Completed') {
                    const s = new Date(`1970-01-01T${slot.startTime}:00`);
                    const e = new Date(`1970-01-01T${slot.endTime}:00`);
                    const duration = (e > s) ? (e.getTime() - s.getTime()) / (1000 * 60 * 60) : 0;
                    studyHours += duration;
                    const fullTopicName = `${topic.chapterName} (${topic.isFullChapter ? 'Full Chapter' : topic.subtopicNames.join(', ')})`;
                    if (!topicsStudied.includes(fullTopicName)) topicsStudied.push(fullTopicName);
                    if (chapterMetrics[topic.chapterName]) {
                        chapterMetrics[topic.chapterName].hours += duration;
                        chapterMetrics[topic.chapterName].studyActivities.push({ date: dateString, activity: `Studied ${topic.isFullChapter ? 'chapter' : `subtopic(s): ${topic.subtopicNames.join(', ')}`}` });
                    }
                }
            });

            plan?.questionsSolved.forEach(q => {
                if (chapterMetrics[q.chapter]) {
                    chapterMetrics[q.chapter].questions[q.type] += q.count;
                }
            });

            const scheduledSlots = plan?.schedule.filter(s => s.plannedTopicId) || [];
            const efficiency = scheduledSlots.length > 0 ? (scheduledSlots.filter(s => s.status === 'Completed').length / scheduledSlots.length) * 100 : null;

            dailyBreakdown.push({
                date: dateString, studyHours, coachingHours, efficiency, topicsStudied,
                completedTopics: [], completedTasks: [], schedule: [], wellness: null, dailyMood: null,
                questionsSolved: plan?.questionsSolved || [], coachingActivities: coachingLog?.activities || [],
            });
        }
        
        user.tests.forEach(test => {
            test.syllabus.forEach(item => {
                if (chapterMetrics[item.chapter]) {
                    const neg = test.negativeMarks || { physics: 0, chemistry: 0, math: 0 };
                    const score = (test.marks.physics - neg.physics) + (test.marks.chemistry - neg.chemistry) + (test.marks.math - neg.math);
                    chapterMetrics[item.chapter].tests.push({ id: test.id, name: test.name, score, totalMarks: test.totalMarks, date: test.date });
                }
            });
        });
        
        Object.values(chapterMetrics).forEach(c => c.totalQuestions = c.questions.Basic + c.questions.Mains + c.questions.Advanced);
        Object.values(teacherMetrics).forEach(t => t.avgRating = t.ratings.length ? t.ratings.reduce((a,b)=>a+b,0) / t.ratings.length : 0);

        const totalStudyHours = dailyBreakdown.reduce((sum, day) => sum + day.studyHours, 0);
        const totalCoachingHours = dailyBreakdown.reduce((sum, day) => sum + day.coachingHours, 0);
        const validEfficiencies = dailyBreakdown.map(d => d.efficiency).filter((e): e is number => e !== null);
        const avgEfficiency = validEfficiencies.length > 0 ? validEfficiencies.reduce((a,b) => a+b, 0) / validEfficiencies.length : null;
        const totalQuestionsSolved = dailyBreakdown.reduce((sum, day) => sum + day.questionsSolved.reduce((s, q) => s + q.count, 0), 0);
        const questionsBySubject: ReportData['questionsBySubject'] = [{subject:'Physics', count:0},{subject:'Chemistry', count:0},{subject:'Math', count:0}];
        const questionsByType: ReportData['questionsByType'] = [];
        
        const validWellness = wellnessInRange.filter(w => w.mood);
        const avgMood = validWellness.length > 0 ? validWellness.reduce((sum, w) => sum + w.mood, 0) / validWellness.length : null;
        const avgSleep = wellnessInRange.length > 0 ? wellnessInRange.reduce((sum, w) => sum + w.sleepHours, 0) / wellnessInRange.length : null;

        const studyHoursBySubject: ReportData['studyHoursBySubject'] = [{subject: 'Physics', hours: 0}, {subject: 'Chemistry', hours: 0}, {subject: 'Math', hours: 0}];

        return {
            title: `Performance Report`, dateRange: `${formatDateToDisplay(start)} - ${formatDateToDisplay(end)}`,
            totalStudyHours, totalCoachingHours, avgEfficiency, totalQuestionsSolved,
            studyHoursBySubject, questionsBySubject, questionsByType, testsTaken: testsInRange,
            wellnessSummary: { avgMood, avgSleep }, dailyBreakdown, chapterMetrics, teacherMetrics
        };
    };

    const handleGenerate = () => setReport(generateReport(startDate, endDate));

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text-primary">Comprehensive Reports</h1>
            <div className="bg-surface p-4 rounded-xl shadow-md border border-accent flex flex-col sm:flex-row items-center gap-4 no-print">
                <div className="flex items-center gap-2"><label htmlFor="start-date">From:</label><input type="date" id="start-date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-2 bg-background border border-accent rounded-md" /></div>
                <div className="flex items-center gap-2"><label htmlFor="end-date">To:</label><input type="date" id="end-date" value={endDate} onChange={e => setEndDate(e.target.value)} className="p-2 bg-background border border-accent rounded-md" /></div>
                <button onClick={handleGenerate} className="bg-primary text-white py-2 px-6 rounded-md font-semibold hover:bg-primary-light transition-transform hover:scale-105">Generate Report</button>
            </div>

             {report && <div className="mt-6 bg-surface p-6 sm:p-8 rounded-xl shadow-lg border border-accent printable-area print-bg-white" id="report-content">
                <div className="hidden print:block text-center mb-8">
                    <h1 className="text-4xl font-bold text-slate-800">GURPINDER's PREP METER</h1>
                    <p className="text-xl mt-2 text-slate-600">{user?.displayName}'s Performance Report</p>
                </div>
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-3xl font-bold text-text-primary print-text-black">{report.title}</h2>
                        <p className="text-text-secondary print-text-black">{report.dateRange}</p>
                    </div>
                    <div className="no-print flex items-center space-x-2">
                        <button onClick={() => window.print()} className="flex items-center bg-primary/20 text-primary py-2 px-4 rounded-md font-semibold hover:bg-primary/30 transition-transform hover:scale-105">
                            <PrinterIcon className="w-5 h-5 mr-2" /> Print / PDF
                        </button>
                    </div>
                </div>

                <div className="border-b border-accent mt-6 no-print">
                    <nav className="flex space-x-4 -mb-px" aria-label="Tabs">
                        <button onClick={() => setActiveTab('overall')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'overall' ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:text-text-primary hover:border-gray-300'}`}>Overall Analysis</button>
                        <button onClick={() => setActiveTab('chapterwise')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'chapterwise' ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:text-text-primary hover:border-gray-300'}`}>Chapter-wise Analysis</button>
                        <button onClick={() => setActiveTab('coaching')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'coaching' ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:text-text-primary hover:border-gray-300'}`}>Coaching Analysis</button>
                    </nav>
                </div>
                
                <div className="mt-8">
                    <div className={activeTab === 'overall' ? 'block' : 'hidden'}><OverallAnalysis report={report} /></div>
                    <div className={activeTab === 'chapterwise' ? 'block' : 'hidden'}><ChapterwiseAnalysis report={report} user={user} /></div>
                    <div className={activeTab === 'coaching' ? 'block' : 'hidden'}><CoachingAnalysis report={report} /></div>
                    <div className="print:block hidden">
                        <OverallAnalysis report={report} />
                        <ChapterwiseAnalysis report={report} user={user} />
                        <CoachingAnalysis report={report} />
                    </div>
                </div>
            </div>}

            {!report && (
                <div className="text-center text-text-secondary py-12">
                    <p>Select a date range and click "Generate Report" to see your performance overview.</p>
                </div>
            )}
        </div>
    );
};

export default Reports;