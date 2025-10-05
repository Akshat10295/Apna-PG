import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { pgAPI } from '../../services/api';
import PGList from './PGList';
import PGForm from './PGForm';

const Dashboard = () => {
    const [pgs, setPgs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingPG, setEditingPG] = useState(null);
    const { user, logout } = useAuth();

    useEffect(() => {
        fetchMyPGs();
    }, []);

    const fetchMyPGs = async () => {
        try {
            setLoading(true);
            const response = await pgAPI.getMyPGs();
            setPgs(response.data.data.pgs);
        } catch (error) {
            console.error('Error fetching PGs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddPG = () => {
        setEditingPG(null);
        setShowAddForm(true);
    };

    const handleEditPG = (pg) => {
        setEditingPG(pg);
        setShowAddForm(true);
    };

    const handleDeletePG = async (pgId) => {
        if (window.confirm('Are you sure you want to delete this PG?')) {
            try {
                await pgAPI.deletePG(pgId);
                setPgs(pgs.filter(pg => pg._id !== pgId));
            } catch (error) {
                console.error('Error deleting PG:', error);
                alert('Failed to delete PG. Please try again.');
            }
        }
    };

    const handleFormSubmit = async (pgData) => {
        try {
            if (editingPG) {
                const response = await pgAPI.updatePG(editingPG._id, pgData);
                setPgs(pgs.map(pg => 
                    pg._id === editingPG._id ? response.data.data.pg : pg
                ));
            } else {
                const response = await pgAPI.createPG(pgData);
                setPgs([...pgs, response.data.data.pg]);
            }
            setShowAddForm(false);
            setEditingPG(null);
        } catch (error) {
            console.error('Error saving PG:', error);
            throw error;
        }
    };

    const handleFormCancel = () => {
        setShowAddForm(false);
        setEditingPG(null);
    };

    if (loading) {
        return <div className="loading">Loading your PGs...</div>;
    }

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div className="header-content">
                    <h1>Welcome, {user?.fullName}!</h1>
                    <div className="header-actions">
                        <button onClick={handleAddPG} className="add-pg-btn">
                            + List Your PG
                        </button>
                        <button onClick={logout} className="logout-btn">
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="dashboard-main">
                <div className="dashboard-stats">
                    <div className="stat-card">
                        <h3>Total PGs</h3>
                        <div className="stat-number">{pgs.length}</div>
                    </div>
                    <div className="stat-card">
                        <h3>Verified</h3>
                        <div className="stat-number">{pgs.length}</div>
                    </div>
                    <div className="stat-card">
                        <h3>Unverified</h3>
                        <div className="stat-number">0</div>
                    </div>
                </div>

                {showAddForm ? (
                    <PGForm
                        pg={editingPG}
                        onSubmit={handleFormSubmit}
                        onCancel={handleFormCancel}
                    />
                ) : (
                    <PGList
                        pgs={pgs}
                        onEdit={handleEditPG}
                        onDelete={handleDeletePG}
                    />
                )}
            </main>
        </div>
    );
};

export default Dashboard;