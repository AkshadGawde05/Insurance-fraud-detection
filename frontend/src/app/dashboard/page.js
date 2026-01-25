'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const [claims, setClaims] = useState([]);

    useEffect(() => {
        const fetchClaims = async () => {
            try {
                const { data } = await api.get('/claims');
                setClaims(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchClaims();
    }, []);

    return (
        <div style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Dashboard</h1>
                <div>
                    <span style={{ marginRight: '1rem' }}>Welcome, {user?.firstName}</span>
                    <button onClick={logout} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>Logout</button>
                </div>
            </div>

            <h2>Your Claims</h2>
            <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                {claims.map(claim => (
                    <div key={claim._id} style={{ border: '1px solid #ccc', padding: '1rem', borderRadius: '4px' }}>
                        <h3>{claim.claimId}</h3>
                        <p>Status: <strong>{claim.currentStatus}</strong></p>
                        <p>Policy: {claim.insurance.policyTitle}</p>
                    </div>
                ))}
                {claims.length === 0 && <p>No claims found.</p>}
            </div>
        </div>
    );
}
