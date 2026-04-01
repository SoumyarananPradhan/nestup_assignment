import { useState, useEffect } from 'react';
import api from '../services/api';
import { CheckCircle, AlertCircle, Clock } from 'lucide-react';

export default function MemberDashboard() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // For demo purposes, we assume the logged-in member has User ID: 1
    // In a real app, this comes from your Auth Context/JWT token
    const currentUserId = 1; 

    const fetchTasks = async () => {
        try {
            const response = await api.get('work-items/');
            // Filter tasks assigned only to this member
            const myTasks = response.data.filter(task => task.assigned_to === currentUserId);
            setTasks(myTasks);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching tasks:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleProgressChange = async (taskId, newProgress) => {
        try {
            // Optimistic UI update for immediate feedback
            setTasks(tasks.map(t => t.id === taskId ? { ...t, progress: newProgress } : t));
            
            // Send update to Django API
            await api.patch(`work-items/${taskId}/`, { progress: newProgress });
            
            // Re-fetch to get any cascading status changes triggered by the backend
            fetchTasks(); 
        } catch (error) {
            console.error("Failed to update progress", error);
        }
    };

    const StatusIcon = ({ status }) => {
        if (status === 'done') return <CheckCircle className="text-green-500 w-5 h-5" />;
        if (status === 'blocked') return <AlertCircle className="text-red-500 w-5 h-5" />;
        return <Clock className="text-blue-500 w-5 h-5" />;
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading your workspace...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">My Assigned Tasks</h2>
            
            {tasks.length === 0 ? (
                <div className="bg-white p-8 rounded-lg shadow-sm border text-center text-gray-500">
                    You have no tasks assigned currently.
                </div>
            ) : (
                <div className="space-y-4">
                    {tasks.map((task) => (
                        <div key={task.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between transition-all hover:shadow-md">
                            
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <StatusIcon status={task.status} />
                                    <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                                    <span className={`text-xs px-2 py-1 rounded-full uppercase font-bold 
                                        ${task.priority === 'high' || task.priority === 'critical' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                                        {task.priority}
                                    </span>
                                </div>
                                <p className="text-gray-600 text-sm mb-4">{task.description}</p>
                                
                                {/* Show downstream impact (Bonus points for the demo!) */}
                                {task.blocking.length > 0 && (
                                    <div className="text-xs text-orange-600 bg-orange-50 inline-block px-3 py-1 rounded border border-orange-100">
                                        ⚠️ This task is blocking {task.blocking.length} other task(s).
                                    </div>
                                )}
                            </div>

                            <div className="w-full md:w-64 bg-gray-50 p-4 rounded-md border">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Progress: {task.progress}%
                                </label>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="100" 
                                    step="10"
                                    value={task.progress}
                                    disabled={task.status === 'blocked'}
                                    onChange={(e) => handleProgressChange(task.id, parseInt(e.target.value))}
                                    className={`w-full h-2 rounded-lg appearance-none cursor-pointer 
                                        ${task.status === 'blocked' ? 'bg-gray-200 cursor-not-allowed' : 'bg-blue-200'}`}
                                />
                                {task.status === 'blocked' && (
                                    <p className="text-xs text-red-500 mt-2">Currently blocked by a predecessor.</p>
                                )}
                            </div>

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}