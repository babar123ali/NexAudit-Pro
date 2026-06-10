import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiClock, FiTrash2, FiPlus } from 'react-icons/fi';

// 🌟 API URL defined for dynamic local/production routing
const API_URL = import.meta.env?.VITE_API_URL || process.env?.REACT_APP_API_URL || 'http://localhost:5000';

const ScheduleForm = () => {
    const [url, setUrl] = useState('');
    const [frequency, setFrequency] = useState(24);
    const [schedules, setSchedules] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const fetchSchedules = async () => {
        try {
            // 🌟 Updated to use dynamic API_URL
            const res = await axios.get(`${API_URL}/api/schedules`);
            setSchedules(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchSchedules();
    }, []);

    const addSchedule = async (e) => {
        e.preventDefault();
        if (!url) return;
        try {
            // 🌟 Updated to use dynamic API_URL
            await axios.post(`${API_URL}/api/schedules`, {
                url,
                auditType: 'general',
                strategy: 'desktop',
                frequencyHours: frequency
            });
            setUrl('');
            fetchSchedules();
        } catch (err) {
            alert('Failed to add schedule');
        }
    };

    const deleteSchedule = async (id) => {
        // 🌟 Updated to use dynamic API_URL
        await axios.delete(`${API_URL}/api/schedules/${id}`);
        fetchSchedules();
    };

    return (
        <div className="schedule-panel">
            <button onClick={() => setShowForm(!showForm)} className="toggle-schedule-btn">
                <FiClock /> Scheduled Audits {schedules.length > 0 && `(${schedules.length})`}
            </button>
            {showForm && (
                <div className="schedule-form">
                    <h4>Add Scheduled Audit</h4>
                    <form onSubmit={addSchedule}>
                        <input
                            type="url"
                            placeholder="https://example.com"
                            value={url}
                            onChange={e => setUrl(e.target.value)}
                            required
                        />
                        <select value={frequency} onChange={e => setFrequency(Number(e.target.value))}>
                            <option value={6}>Every 6 hours</option>
                            <option value={12}>Every 12 hours</option>
                            <option value={24}>Daily</option>
                            <option value={168}>Weekly</option>
                        </select>
                        <button type="submit"><FiPlus /> Schedule</button>
                    </form>
                    {schedules.length > 0 && (
                        <ul className="schedule-list">
                            {schedules.map(s => (
                                <li key={s._id}>
                                    <span>{s.url}</span>
                                    <span className="freq">every {s.frequencyHours}h</span>
                                    <button onClick={() => deleteSchedule(s._id)}><FiTrash2 /></button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
};

export default ScheduleForm;