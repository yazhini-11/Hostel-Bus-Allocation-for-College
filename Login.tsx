import React, { useState } from 'react';
import axios from 'axios';
import { User, Lock, ShieldCheck, GraduationCap, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Login = ({ onLogin }) => {
    const [isAdmin, setIsAdmin] = useState(false);
    const [studentId, setStudentId] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:5000/api/login', {
                studentId,
                phone,
                isAdmin
            });

            if (response.data.success) {
                onLogin(response.data.user);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[80vh]">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass glass-card w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold title-gradient mb-2">Welcome Back</h2>
                    <p className="text-slate-500">Sign in to manage your transport</p>
                </div>

                <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
                    <button
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg transition-all ${!isAdmin ? 'bg-white shadow text-indigo-600 font-bold' : 'text-slate-500'}`}
                        onClick={() => { setIsAdmin(false); setError(''); }}
                    >
                        <GraduationCap size={18} />
                        Student
                    </button>
                    <button
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg transition-all ${isAdmin ? 'bg-white shadow text-indigo-600 font-bold' : 'text-slate-500'}`}
                        onClick={() => { setIsAdmin(true); setError(''); }}
                    >
                        <ShieldCheck size={18} />
                        Admin
                    </button>
                </div>

                <form onSubmit={handleLogin}>
                    <div className="space-y-4">
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder={isAdmin ? "Admin Username" : "Student ID"}
                                className="input-field pl-11 mb-0"
                                value={studentId}
                                onChange={(e) => setStudentId(e.target.value)}
                                required
                            />
                        </div>

                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type={isAdmin ? "password" : "text"}
                                placeholder={isAdmin ? "Password" : "Phone Number"}
                                className="input-field pl-11 mb-0"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="flex items-center gap-2 text-red-500 bg-red-50 p-3 rounded-lg text-sm font-medium border border-red-100"
                                >
                                    <AlertCircle size={16} />
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button
                            type="submit"
                            className="btn-primary w-full flex justify-center items-center gap-2 py-3 mt-4"
                            disabled={loading}
                        >
                            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Sign In'}
                        </button>
                    </div>
                </form>

                {!isAdmin && (
                    <div className="mt-8 pt-6 border-t border-slate-100">
                        <p className="text-center text-xs text-slate-400">
                            Sample IDs: 2024CS01, 2024CS02 (Phone: 9876543210, 9876543212)
                        </p>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default Login;
