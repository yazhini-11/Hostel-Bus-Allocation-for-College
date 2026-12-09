import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bus, MapPin, Calendar, CheckCircle2, AlertCircle, Info, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StudentDashboard = ({ user }) => {
    const [occasions, setOccasions] = useState([]);
    const [selectedOccasion, setSelectedOccasion] = useState(null);
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchOccasions();
    }, []);

    const fetchOccasions = async () => {
        const res = await axios.get('http://localhost:5000/api/occasions');
        setOccasions(res.data);
        if (res.data.length > 0) {
            handleSelectOccasion(res.data[0]);
        }
    };

    const handleSelectOccasion = async (occ) => {
        setSelectedOccasion(occ);
        setLoading(true);
        const res = await axios.get(`http://localhost:5000/api/occasions/${occ.id}/buses`);
        setBuses(res.data);
        setLoading(false);
    };

    const handleSubmitWillingness = async (busNumber) => {
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            const res = await axios.post('http://localhost:5000/api/submit-willingness', {
                studentId: user.student_id,
                occasionId: selectedOccasion.id,
                busNumber: busNumber
            });
            if (res.data.success) {
                setMessage({ type: 'success', text: res.data.message });
            }
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Submission failed.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <header className="glass p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 mb-2">Hello, {user.name}!</h2>
                    <p className="text-slate-500">Select an occasion and register your travel willingness.</p>
                </div>
                <div className="bg-white/50 p-4 rounded-2xl border border-white/20 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                        <Info size={14} /> My Profile
                    </div>
                    <p className="text-sm font-bold text-indigo-600">{user.student_id}</p>
                    <p className="text-xs text-slate-500">{user.department} - Year {user.year}</p>
                </div>
            </header>

            <div className="space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2 text-slate-700 ml-2">
                    <Calendar className="text-indigo-500" size={20} />
                    Select Occasion
                </h3>
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                    {occasions.map((occ) => (
                        <button
                            key={occ.id}
                            onClick={() => handleSelectOccasion(occ)}
                            className={`flex-none px-6 py-3 rounded-2xl font-bold transition-all ${selectedOccasion?.id === occ.id ? 'btn-primary' : 'glass text-slate-500 hover:text-indigo-600'}`}
                        >
                            {occ.name}
                        </button>
                    ))}
                </div>
            </div>

            <AnimatePresence>
                {message.text && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`p-4 rounded-2xl flex items-center gap-3 font-bold border ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}
                    >
                        {message.type === 'success' ? <CheckCircle2 /> : <AlertCircle />}
                        {message.text}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? (
                    <div className="col-span-full flex justify-center py-20">
                        <Loader2 className="animate-spin text-indigo-500" size={48} />
                    </div>
                ) : buses.length > 0 ? (
                    buses.map((bus) => (
                        <motion.div
                            layout
                            key={bus.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="glass p-6 rounded-3xl space-y-6 flex flex-col justify-between"
                        >
                            <div className="space-y-4">
                                <div className="flex justify-between items-start">
                                    <div className="bg-indigo-600 p-3 rounded-2xl text-white">
                                        <Bus size={24} />
                                    </div>
                                    <div className="bg-slate-100 px-3 py-1 rounded-full text-[10px] font-black text-slate-500 uppercase">
                                        ID: {bus.bus_number}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-xl font-bold text-slate-800">Route {bus.route}</h4>
                                    <div className="flex items-center gap-1 text-slate-500 mt-1">
                                        <MapPin size={14} />
                                        <span className="text-sm font-medium">Multiple Stoppings</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    <div className="bg-white/40 p-3 rounded-2xl border border-white/50">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">In-Charge</p>
                                        <p className="text-sm font-bold text-slate-700">{bus.incharge_name}</p>
                                    </div>
                                    <div className="bg-white/40 p-3 rounded-2xl border border-white/50">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone</p>
                                        <p className="text-sm font-bold text-slate-700">{bus.incharge_phone}</p>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => handleSubmitWillingness(bus.bus_number)}
                                className="btn-primary w-full py-4 mt-6 flex justify-center items-center gap-2 group"
                                disabled={loading}
                            >
                                Submit Willingness
                                <CheckCircle2 size={20} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-full glass p-12 text-center text-slate-400 rounded-3xl">
                        <Info size={48} className="mx-auto mb-4 opacity-20" />
                        <p className="font-bold text-lg">No buses added for this occasion yet.</p>
                        <p className="text-sm">Please check back later or contact the administrator.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
