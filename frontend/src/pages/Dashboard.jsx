import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const { user, signOut } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [habits, setHabits] = useState([]);
    const [summary, setSummary] = useState({ total: 0, completed: 0, percentage: 0 });
    const [newHabitName, setNewHabitName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [habitsRes, summaryRes] = await Promise.all([
                api.get('/habits'),
                api.get('/today-summary')
            ]);
            setHabits(habitsRes.data);
            setSummary(summaryRes.data);
            setError(null);
        } catch (err) {
            console.error("Failed to fetch data", err);
            setError("Unable to load your habits. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAddHabit = async (e) => {
        e.preventDefault();
        if (!newHabitName.trim()) return;

        try {
            await api.post('/habits', { name: newHabitName });
            setNewHabitName('');
            await fetchData();
        } catch (err) {
            alert("Failed to add habit");
        }
    };

    const handleToggle = async (habitId) => {
        const originalHabits = [...habits];
        const updatedHabits = habits.map(h =>
            h.id === habitId ? { ...h, is_done_today: !h.is_done_today } : h
        );
        setHabits(updatedHabits);

        try {
            await api.post(`/habits/${habitId}/toggle`);
            const summaryRes = await api.get('/today-summary');
            setSummary(summaryRes.data);
        } catch (err) {
            setHabits(originalHabits);
            alert("Failed to toggle habit");
        }
    };

    const handleDeleteHabit = async (habitId) => {
        if (!window.confirm('Are you sure you want to delete this habit? This action cannot be undone.')) {
            return;
        }

        try {
            await api.delete(`/habits/${habitId}`);
            await fetchData();
        } catch (err) {
            console.error('Failed to delete habit', err);
            alert('Failed to delete habit. Please try again.');
        }
    };

    const handleResetProgress = async () => {
        if (!window.confirm('🌅 Ready to start a new day?\n\nThis will DELETE ALL your habits and their progress. Everything will be cleared for a completely fresh start.\n\nThis action cannot be undone. Are you sure?')) {
            return;
        }

        try {
            await api.delete('/habits/reset-all');
            await fetchData();
            alert('✨ Fresh start! All habits deleted. Time to build new ones!');
        } catch (err) {
            console.error('Failed to reset', err);
            alert('Failed to start a new day. Please try again.');
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-900 transition-colors duration-200">
            {/* Navbar */}
            <nav className="bg-white dark:bg-dark-800 shadow-sm border-b border-gray-200 dark:border-dark-700 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-primary-400">
                                HabitTrack
                            </span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-600 dark:text-gray-300 transition-colors">
                                {isDark ? '☀️' : '🌙'}
                            </button>
                            <button
                                onClick={handleResetProgress}
                                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg hidden sm:flex items-center space-x-2"
                                title="Start a new day - reset all progress"
                            >
                                <span>🌅</span>
                                <span>Start a New Day</span>
                            </button>
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:block">
                                {user?.email}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white dark:bg-dark-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-dark-700 transition-colors">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Active Habits</dt>
                        <dd className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{summary.total}</dd>
                    </div>
                    <div className="bg-white dark:bg-dark-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-dark-700 transition-colors">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Completed Today</dt>
                        <dd className="mt-2 text-3xl font-bold text-green-600 dark:text-green-400">{summary.completed}</dd>
                    </div>
                    <div className="bg-white dark:bg-dark-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-dark-700 transition-colors">
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Daily Progress</dt>
                        <div className="flex items-end items-baseline">
                            <dd className="mt-2 text-3xl font-bold text-primary-600 dark:text-primary-400">{summary.percentage}%</dd>
                            <div className="ml-4 flex-1 w-full bg-gray-200 dark:bg-dark-700 rounded-full h-2.5 mb-1.5">
                                <div className="bg-primary-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${summary.percentage}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Add Habit Column */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-dark-800 shadow-sm rounded-xl p-6 border border-gray-100 dark:border-dark-700 sticky top-24">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Add New Habit</h3>
                            <form onSubmit={handleAddHabit} className="space-y-4">
                                <div>
                                    <input
                                        type="text"
                                        className="block w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-dark-600 bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all placeholder-gray-400"
                                        placeholder="e.g. Drink 3L water..."
                                        value={newHabitName}
                                        onChange={(e) => setNewHabitName(e.target.value)}
                                        maxLength={50}
                                    />
                                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Build consistency with small, daily actions.</p>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                                >
                                    Create Habit
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Habits List Column */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-dark-800 shadow-sm rounded-xl overflow-hidden border border-gray-100 dark:border-dark-700">
                            <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-700">
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Your Habits</h3>
                            </div>

                            {loading ? (
                                <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading your habits...</div>
                            ) : habits.length === 0 ? (
                                <div className="p-12 text-center text-gray-500 dark:text-gray-400 flex flex-col items-center">
                                    <div className="text-4xl mb-4">✨</div>
                                    <p>No habits yet. Start your journey by adding one!</p>
                                </div>
                            ) : (
                                <ul className="divide-y divide-gray-100 dark:divide-dark-700">
                                    {habits.map((habit) => (
                                        <li key={habit.id} className="group hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors duration-150">
                                            <div className="px-6 py-4 flex items-center justify-between">
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-lg font-medium truncate transition-colors duration-200 ${habit.is_done_today
                                                        ? 'text-gray-400 dark:text-gray-500 line-through'
                                                        : 'text-gray-900 dark:text-white'
                                                        }`}>
                                                        {habit.name}
                                                    </p>
                                                </div>
                                                <div className="ml-4 flex-shrink-0 flex items-center space-x-3">
                                                    <button
                                                        onClick={() => handleToggle(habit.id)}
                                                        className={`
                                                            relative inline-flex flex-shrink-0 h-8 w-14 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500
                                                            ${habit.is_done_today ? 'bg-green-500' : 'bg-gray-200 dark:bg-dark-600'}
                                                        `}
                                                    >
                                                        <span className="sr-only">Toggle habit</span>
                                                        <span
                                                            aria-hidden="true"
                                                            className={`
                                                                pointer-events-none inline-block h-7 w-7 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200
                                                                ${habit.is_done_today ? 'translate-x-6' : 'translate-x-0'}
                                                            `}
                                                        />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteHabit(habit.id)}
                                                        className="p-2 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                        title="Delete habit"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
