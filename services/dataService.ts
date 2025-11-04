import { User, DailyPlan, PlannedTopic, DailyPlanTask, TopicStatus, Chapter, WellnessLog } from '../types';
import { initialTopics, staticQuotes } from '../constants';
import { db } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const runMigrations = (user: any): User => {
    if (!user.displayName) {
        user.displayName = user.username || user.email?.split('@')[0] || 'Gurpinder';
    }
    if (user.username) delete user.username;
    
    // --- Data Migration for older versions ---
    if ((user as any).dailyGoals) delete (user as any).dailyGoals;
    if ('weeklyPlans' in user) delete (user as any).weeklyPlans;
    if (!user.lectures) user.lectures = [];
    if (!user.dailyQuote) user.dailyQuote = { quote: '', date: '' };
    if ('aiChatHistory' in user) delete (user as any).aiChatHistory;
    if (!user.wellnessLogs) user.wellnessLogs = [];
    if (!user.doubts) user.doubts = [];
    if (!user.teachers) user.teachers = [];
    if (!user.coachingLogs) user.coachingLogs = [];
    
    // Ensure dailyPlans exist and have the new structure
    if (!user.dailyPlans) user.dailyPlans = [];
    user.dailyPlans.forEach((plan: DailyPlan) => {
        if (!plan.subjectPlans) {
            plan.subjectPlans = { Physics: [], Chemistry: [], Math: [] };
        }
         if (!plan.schedule) {
            plan.schedule = [];
        }
        if (!plan.tasks) {
            plan.tasks = [];
        }
        if (plan.isReviewed === undefined) {
             plan.isReviewed = false;
        }
         if (plan.wakeUpTime === undefined) {
             plan.wakeUpTime = '06:00';
        }
        if (plan.sleepTime === undefined) {
             plan.sleepTime = '23:00';
        }
        if (plan.dailyMood === undefined) {
             plan.dailyMood = null;
        }
        if (!plan.questionsSolved) {
            plan.questionsSolved = [];
        } else {
             // Migration for new 'type' field in questionsSolved
            plan.questionsSolved.forEach(q => {
                if (!(q as any).type) {
                    (q as any).type = 'Basic'; // Default existing logs to 'Basic'
                }
            });
        }


        // Add status to existing planned topics
        Object.values(plan.subjectPlans).forEach((subjectPlan: PlannedTopic[]) => {
            subjectPlan.forEach(topic => {
                if (!topic.status) {
                    // @ts-ignore
                    topic.status = topic.completed ? 'Completed' : 'Pending';
                    // @ts-ignore
                    delete topic.completed;
                }
            });
        });
        plan.tasks.forEach((task: DailyPlanTask) => {
             if (!task.status) {
                 // @ts-ignore
                 task.status = task.completed ? 'Completed' : 'Pending';
                 // @ts-ignore
                 delete task.completed;
             }
        });
    });

    if (!user.upcomingTests) user.upcomingTests = [];
    if (!user.events) user.events = [];
    
    // Add new fields to existing tests
    user.tests.forEach((test: any) => {
        if (test.classRank === undefined) test.classRank = null;
        if (test.testScope === undefined) test.testScope = 'Full Syllabus';

        if (typeof test.negativeMarks !== 'object' || test.negativeMarks === null) {
            test.negativeMarks = { physics: 0, chemistry: 0, math: 0 };
        }
        if (test.marks.physics === undefined) test.marks.physics = 0;
        if (test.marks.chemistry === undefined) test.marks.chemistry = 0;
        if (test.marks.math === undefined) test.marks.math = 0;
    });

    // Migration for coaching status in topics
    const migrateTopics = (chapters: Chapter[]) => {
        chapters.forEach(c => {
            if (c.coachingStatus === undefined) {
                c.coachingStatus = TopicStatus.NotStarted;
            }
            c.majorTopics.forEach(mt => {
                mt.subtopics.forEach(st => {
                    if (st.coachingStatus === undefined) {
                        st.coachingStatus = TopicStatus.NotStarted;
                    }
                })
            })
        })
    };
    migrateTopics(user.topics.physics.chapters);
    user.topics.chemistry.sections.forEach((s: any) => migrateTopics(s.chapters));
    migrateTopics(user.topics.math.chapters);

    // --- Gamification Migration ---
    if (!user.achievements) user.achievements = [];
    if (!user.challenges) user.challenges = [];
    if (!user.rank) {
        user.rank = { name: 'Explorer I', tier: 'Bronze', score: 0, level: 1 };
    }
    if (!user.lastRankUpdate) {
        user.lastRankUpdate = new Date(0).toISOString(); // Set to epoch to force immediate update
    }
    if (user.personalBestStudyHours === undefined) {
        user.personalBestStudyHours = 0;
    }

    return user as User;
};


export const createUserDocument = async (userAuth: { uid: string; email?: string | null }, displayName?: string): Promise<User> => {
    const userRef = doc(db, 'users', userAuth.uid);
    const email = userAuth.email || 'no-email-provided';

    const newUser: User = {
        uid: userAuth.uid,
        email: email,
        displayName: displayName || email.split('@')[0],
        studyStreak: 1,
        lastLogin: new Date().toISOString(),
        topics: initialTopics,
        tests: [],
        notes: "My JEE Journey begins today!",
        dailyPlans: [],
        lectures: [],
        events: [],
        upcomingTests: [],
        wellnessLogs: [],
        doubts: [],
        teachers: [],
        coachingLogs: [],
        dailyQuote: {
            quote: staticQuotes[0],
            date: new Date().toDateString(),
        },
        achievements: [],
        challenges: [],
        rank: { name: 'Explorer I', tier: 'Bronze', score: 0, level: 1 },
        lastRankUpdate: new Date().toISOString(),
        personalBestStudyHours: 0,
    };
    
    await setDoc(userRef, {
        ...newUser,
        createdAt: serverTimestamp(),
    });

    return newUser;
};

export const getUserDocument = async (uid: string): Promise<User | null> => {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        const userData = docSnap.data() as User;
        return runMigrations(userData);
    }
    return null;
};

export const saveUserData = async (uid: string, data: User): Promise<void> => {
    const userRef = doc(db, 'users', uid);
    // This will overwrite the document with the new state, ensuring consistency.
    await setDoc(userRef, data, { merge: false });
};