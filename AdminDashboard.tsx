import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Bus, Calendar, Users, Download, ChevronRight, Info, Phone, MapPin, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
    const [occasions, setOccasions] = useState([]);
    const [selectedOccasion, setSelectedOccasion] = useState(null);
    const [buses, setBuses] = useState([]);
    const [selectedBus, setSelectedBus] = useState(null);
    const [students, setStudents] = useState([]);
    const [showAddOccasion, setShowAddOccasion] = useState(false);
    const [showAddBus, setShowAddBus] = useState(false);
    const [loading, setLoading] = useState(false);

    // Form States
    const [newOccasion, setNewOccasion] = useState({ name: '', date: '' });
    const [newBus, setNewBus] = useState({
        bus_number: '', route: '', incharge_name: '', incharge_phone: '',
        driver_name: '', driver_phone: '', seat_limit: 50
    });

    useEffect(() => {
        fetchOccasions();
    }, []);

    const fetchOccasions = async () => {
        const res = await axios.get('http://localhost:5000/api/occasions');
        setOccasions(res.data);
    };

    const handleCreateOccasion = async (e) => {
        e.preventDefault();
        await axios.post('http://localhost:5000/api/occasions', newOccasion);
        setNewOccasion({ name: '', date: '' });
        setShowAddOccasion(false);
        fetchOccasions();
    };

    const handleSelectOccasion = async (occ) => {
        setSelectedOccasion(occ);
        setSelectedBus(null);
        setStudents([]);
        const res = await axios.get(`http://localhost:5000/api/occasions/${occ.id}/buses`);
        setBuses(res.data);
    };

    const handleAddBus = async (e) => {
        e.preventDefault();
        await axios.post(`http://localhost:5000/api/occasions/${selectedOccasion.id}/buses`, newBus);
        setNewBus({ bus_number: '', route: '', incharge_name: '', incharge_phone: '', driver_name: '', driver_phone: '', seat_limit: 50 });
        setShowAddBus(false);
        handleSelectOccasion(selectedOccasion);
    };

    const handleViewBus = async (bus) => {
        setSelectedBus(bus);
        const res = await axios.get(`http://localhost:5000/api/occasions/${selectedOccasion.id}/buses/${bus.bus_number}/students`);
        setStudents(res.data);
    };

    const handleExport = (bus) => {
        window.open(`http://localhost:5000/api/export/${selectedOccasion.id}/${bus.bus_number}`);
    };

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold title-gradient">Administrator Console</h2>
                    <p className="text-slate-500">Manage transport schedules and student lists</p>
                </div>
                <button
                    onClick={() => setShowAddOccasion(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={20} />
                    Create New Occasion
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Occasions List */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2 text-slate-700">
                        <Calendar className="text-indigo-500" size={20} />
                        Active Occasions
                    </h3>
                    <div className="space-y-3">
                        {occasions.map((occ) => (
                            <motion.div
                                key={occ.id}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => handleSelectOccasion(occ)}
                                className={`glass p-4 rounded-xl cursor-pointer transition-all border-l-4 ${selectedOccasion?.id === occ.id ? 'border-indigo-600 bg-white' : 'border-transparent opacity-80'}`}
                            >
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h4 className="font-bold text-slate-800">{occ.name}</h4>
                                        <span className="text-xs text-slate-500">{occ.date}</span>
                                    </div>
                                    <ChevronRight size={18} className={selectedOccasion?.id === occ.id ? 'text-indigo-600' : 'text-slate-300'} />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Middle: Buses for Selected Occasion */}
                <div className="lg:col-span-2 space-y-4">
                    {!selectedOccasion ? (
                        <div className="glass glass-card h-64 flex flex-col justify-center items-center text-slate-400">
                            <Bus size={48} className="mb-4 opacity-20" />
                            <p>Select an occasion to view details</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex justify-between items-end">
                                <div>
                                    <h3 className="text-2xl font-bold text-slate-800">{selectedOccasion.name}</h3>
                                    <p className="text-slate-500">Available buses for this travel window</p>
                                </div>
                                <button
                                    onClick={() => setShowAddBus(true)}
                                    className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors"
                                >
                                    <Plus size={18} /> Add Bus
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {buses.map((bus) => (
                                    <div key={bus.id} className="glass p-5 rounded-2xl space-y-4">
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                                                    <Bus size={20} />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-lg">Bus {bus.bus_number}</h4>
                                                    <span className="text-xs text-slate-500 uppercase tracking-wider">{bus.route}</span>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleExport(bus)}
                                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                title="Download Student List"
                                            >
                                                <Download size={20} />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-100 text-xs">
                                            <div>
                                                <p className="text-slate-400 mb-1">In-Charge</p>
                                                <p className="font-bold text-slate-700">{bus.incharge_name}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-400 mb-1">Route Info</p>
                                                <p className="font-bold text-slate-700">{bus.route}</p>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center pt-2">
                                            <button
                                                onClick={() => handleViewBus(bus)}
                                                className="text-indigo-600 hover:underline text-sm font-bold flex items-center gap-1"
                                            >
                                                <Users size={16} /> View Students
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Students List Table for Selected Bus */}
                            {selectedBus && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="glass rounded-2xl overflow-hidden"
                                >
                                    <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
                                        <h4 className="font-bold text-slate-700 flex items-center gap-2">
                                            <Users size={18} className="text-indigo-500" />
                                            Willing Students: Bus {selectedBus.bus_number}
                                        </h4>
                                        <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-bold">
                                            {students.length} Registered
                                        </span>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead className="bg-slate-50/50 text-slate-500 text-xs uppercase">
                                                <tr>
                                                    <th className="px-6 py-3">Student ID</th>
                                                    <th className="px-6 py-3">Name</th>
                                                    <th className="px-6 py-3">Dept/Year</th>
                                                    <th className="px-6 py-3">Stopping</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 text-sm">
                                                {students.length > 0 ? students.map(s => (
                                                    <tr key={s.student_id} className="hover:bg-slate-50/50">
                                                        <td className="px-6 py-4 font-medium text-slate-700">{s.student_id}</td>
                                                        <td className="px-6 py-4">{s.name}</td>
                                                        <td className="px-6 py-4">{s.department} / {s.year}</td>
                                                        <td className="px-6 py-4">
                                                            <span className="flex items-center gap-1 text-slate-500">
                                                                <MapPin size={12} /> {s.stopping}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                )) : (
                                                    <tr><td colSpan="4" className="px-6 py-8 text-center text-slate-400">No students registered yet</td></tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Add Occasion Modal */}
            {showAddOccasion && (
                <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex justify-center items-center">
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass glass-card max-w-md w-full m-4">
                        <h3 className="text-xl font-bold mb-6">Create New Occasion</h3>
                        <form onSubmit={handleCreateOccasion} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Occasion Name</label>
                                <input type="text" placeholder="e.g. Diwali 2026" className="input-field mt-1"
                                    value={newOccasion.name} onChange={e => setNewOccasion({ ...newOccasion, name: e.target.value })} required />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Travel Date</label>
                                <input type="date" className="input-field mt-1"
                                    value={newOccasion.date} onChange={e => setNewOccasion({ ...newOccasion, date: e.target.value })} required />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowAddOccasion(false)} className="flex-1 py-2 font-bold text-slate-500">Cancel</button>
                                <button type="submit" className="btn-primary flex-1">Create</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Add Bus Modal */}
            {showAddBus && (
                <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex justify-center items-center">
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass glass-card max-w-lg w-full m-4">
                        <h3 className="text-xl font-bold mb-6">Add Bus to {selectedOccasion.name}</h3>
                        <form onSubmit={handleAddBus} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">Bus Number</label>
                                    <input type="text" placeholder="e.g. 12" className="input-field mt-1"
                                        value={newBus.bus_number} onChange={e => setNewBus({ ...newBus, bus_number: e.target.value })} required />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">Route</label>
                                    <input type="text" placeholder="e.g. Route A" className="input-field mt-1"
                                        value={newBus.route} onChange={e => setNewBus({ ...newBus, route: e.target.value })} required />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">In-Charge Name</label>
                                    <input type="text" className="input-field mt-1"
                                        value={newBus.incharge_name} onChange={e => setNewBus({ ...newBus, incharge_name: e.target.value })} required />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">In-Charge Phone</label>
                                    <input type="text" className="input-field mt-1"
                                        value={newBus.incharge_phone} onChange={e => setNewBus({ ...newBus, incharge_phone: e.target.value })} required />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">Driver Name</label>
                                    <input type="text" className="input-field mt-1"
                                        value={newBus.driver_name} onChange={e => setNewBus({ ...newBus, driver_name: e.target.value })} required />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase">Seat Limit</label>
                                    <input type="number" className="input-field mt-1"
                                        value={newBus.seat_limit} onChange={e => setNewBus({ ...newBus, seat_limit: e.target.value })} required />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowAddBus(false)} className="flex-1 py-2 font-bold text-slate-500">Cancel</button>
                                <button type="submit" className="btn-primary flex-1">Add Bus</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
