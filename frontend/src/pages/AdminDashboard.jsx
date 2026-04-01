import { useState, useEffect, useCallback } from 'react';
import ReactFlow, { Background, Controls, MarkerType, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import 'reactflow/dist/style.css';
import api from '../services/api';
import { Users, AlertTriangle, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
    const [tasks, setTasks] = useState([]);
    const [dependencies, setDependencies] = useState([]);
    const [nodes, setNodes] = useState([]);
    const [edges, setEdges] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [taskRes, depRes] = await Promise.all([
                api.get('work-items/'),
                api.get('dependencies/')
            ]);
            
            const fetchedTasks = taskRes.data;
            const fetchedDeps = depRes.data;
            
            setTasks(fetchedTasks);
            setDependencies(fetchedDeps);
            
            // 1. Map Django Tasks to React Flow Nodes
            const flowNodes = fetchedTasks.map((task, index) => {
                // Determine styling based on status
                let borderColor = 'border-gray-300';
                let bgColor = 'bg-white';
                if (task.status === 'done') { borderColor = 'border-green-500'; bgColor = 'bg-green-50'; }
                if (task.status === 'blocked') { borderColor = 'border-red-500'; bgColor = 'bg-red-50'; }
                if (task.status === 'in-progress') { borderColor = 'border-blue-500'; bgColor = 'bg-blue-50'; }

                return {
                    id: task.id.toString(),
                    // Simple grid layout to space them out initially. (Users can drag them around)
                    position: { x: 250 * (index % 3), y: 150 * Math.floor(index / 3) },
                    data: { 
                        label: (
                            <div className={`p-3 border-2 rounded-md shadow-sm w-48 text-left ${borderColor} ${bgColor}`}>
                                <div className="font-bold text-sm text-gray-800 truncate">{task.title}</div>
                                <div className="text-xs text-gray-500 mt-1">User ID: {task.assigned_to}</div>
                                <div className="mt-2 text-xs font-semibold uppercase">
                                    {task.status} ({task.progress}%)
                                </div>
                            </div>
                        ) 
                    },
                };
            });

            // 2. Map Django Dependencies to React Flow Edges
            const flowEdges = fetchedDeps.map(dep => ({
                id: `e${dep.predecessor}-${dep.successor}`,
                source: dep.predecessor.toString(),
                target: dep.successor.toString(),
                label: `${dep.dependency_type} @ ${dep.threshold}%`,
                animated: dep.dependency_type === 'partial', // Animate partial dependencies!
                style: { stroke: dep.dependency_type === 'full' ? '#ef4444' : '#f59e0b', strokeWidth: 2 },
                markerEnd: { type: MarkerType.ArrowClosed, color: dep.dependency_type === 'full' ? '#ef4444' : '#f59e0b' },
            }));

            setNodes(flowNodes);
            setEdges(flowEdges);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching admin data:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Boilerplate for allowing the admin to drag nodes around the canvas
    const onNodesChange = useCallback((changes) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
    const onEdgesChange = useCallback((changes) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);

    if (loading) return <div className="p-8 text-center text-gray-500">Loading system overview...</div>;

    const blockedTasksCount = tasks.filter(t => t.status === 'blocked').length;
    const doneTasksCount = tasks.filter(t => t.status === 'done').length;

    return (
        <div className="flex flex-col h-[85vh] gap-6">
            {/* Top Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border flex items-center gap-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-full"><Users size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Work Items</p>
                        <p className="text-2xl font-bold text-gray-800">{tasks.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border flex items-center gap-4">
                    <div className="p-3 bg-red-100 text-red-600 rounded-full"><AlertTriangle size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Bottlenecks (Blocked)</p>
                        <p className="text-2xl font-bold text-gray-800">{blockedTasksCount}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border flex items-center gap-4">
                    <div className="p-3 bg-green-100 text-green-600 rounded-full"><CheckCircle size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Completed</p>
                        <p className="text-2xl font-bold text-gray-800">{doneTasksCount}</p>
                    </div>
                </div>
            </div>

            {/* Visual Process Flow Diagram */}
            <div className="flex-1 bg-white rounded-lg shadow-sm border overflow-hidden relative">
                <div className="absolute top-4 left-4 z-10 bg-white/90 p-2 rounded shadow text-sm font-semibold text-gray-700">
                    Process Flow Diagram
                </div>
                <ReactFlow 
                    nodes={nodes} 
                    edges={edges} 
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    fitView
                >
                    <Background color="#ccc" gap={16} />
                    <Controls />
                </ReactFlow>
            </div>
        </div>
    );
}