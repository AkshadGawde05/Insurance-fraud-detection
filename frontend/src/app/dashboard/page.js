'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '../../services/api';

export default function Dashboard() {
    const { user, loading } = useAuth();
    const [claims, setClaims] = useState([]);
    const [stats, setStats] = useState({
        claimsLive: 0,
        documentsPending: 0,
        documentsSubmitted: 0,
        underReview: 0,
        rejected: 0,
        approved: 0
    });
    const router = useRouter();

    // Client-side route protection
    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const { data } = await api.get('/claims');
                setClaims(data);
                
                // Calculate stats from claims data
                const claimsLive = data.length;
                const documentsPending = data.filter(c => c.currentStatus === 'pending_documents').length;
                const documentsSubmitted = data.filter(c => c.documents && c.documents.length > 0).length;
                const underReview = data.filter(c => c.currentStatus === 'under_review').length;
                const rejected = data.filter(c => c.currentStatus === 'rejected').length;
                const approved = data.filter(c => c.currentStatus === 'approved').length;
                
                setStats({
                    claimsLive,
                    documentsPending,
                    documentsSubmitted,
                    underReview,
                    rejected,
                    approved
                });
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };
        
        // Only fetch claims if user is authenticated
        if (user) {
            fetchDashboardData();
        }
    }, [user]);

    // Show loading state
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
                <p className="text-gray-600">Loading...</p>
            </div>
        );
    }

    // Don't render dashboard content if no user
    if (!user) {
        return null;
    }

    const statCards = [
        {
            title: 'Claim Live As On Date',
            value: stats.claimsLive,
            icon: '📊',
            colorClass: 'from-blue-500 to-blue-600',
            bgClass: 'bg-blue-50',
            textClass: 'text-blue-600',
            borderClass: 'border-blue-500'
        },
        {
            title: 'Documents Pending',
            value: stats.documentsPending,
            icon: '📋',
            colorClass: 'from-amber-500 to-amber-600',
            bgClass: 'bg-amber-50',
            textClass: 'text-amber-600',
            borderClass: 'border-amber-500'
        },
        {
            title: 'Documents Submitted',
            value: stats.documentsSubmitted,
            icon: '📄',
            colorClass: 'from-purple-500 to-purple-600',
            bgClass: 'bg-purple-50',
            textClass: 'text-purple-600',
            borderClass: 'border-purple-500'
        },
        {
            title: 'Under Review',
            value: stats.underReview,
            icon: '🔍',
            colorClass: 'from-cyan-500 to-cyan-600',
            bgClass: 'bg-cyan-50',
            textClass: 'text-cyan-600',
            borderClass: 'border-cyan-500'
        },
        {
            title: 'Rejected',
            value: stats.rejected,
            icon: '❌',
            colorClass: 'from-red-500 to-red-600',
            bgClass: 'bg-red-50',
            textClass: 'text-red-600',
            borderClass: 'border-red-500'
        },
        {
            title: 'Approved',
            value: stats.approved,
            icon: '✅',
            colorClass: 'from-emerald-500 to-emerald-600',
            bgClass: 'bg-emerald-50',
            textClass: 'text-emerald-600',
            borderClass: 'border-emerald-500'
        }
    ];

    const getStatusBadgeClass = (status) => {
        const statusMap = {
            'pending': 'bg-yellow-100 text-yellow-800',
            'pending_documents': 'bg-amber-100 text-amber-800',
            'under_review': 'bg-blue-100 text-blue-800',
            'approved': 'bg-emerald-100 text-emerald-800',
            'rejected': 'bg-red-100 text-red-800',
        };
        return statusMap[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="animate-fadeIn">
            {/* Page Header */}
            <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Dashboard</h1>
                <p className="text-sm md:text-base text-gray-600">Welcome back, {user?.firstName}! Here's your overview</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 mb-8">
                {statCards.map((stat, index) => (
                    <div 
                        key={index} 
                        className={`bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer hover:-translate-y-1 border-l-4 ${stat.borderClass}`}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={`w-12 h-12 rounded-xl ${stat.bgClass} flex items-center justify-center text-2xl`}>
                                {stat.icon}
                            </div>
                        </div>
                        <h3 className="text-sm font-medium text-gray-600 mb-2">{stat.title}</h3>
                        <p className={`text-3xl md:text-4xl font-bold ${stat.textClass}`}>
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Recent Claims Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900 mb-3 md:mb-0">Recent Claims</h2>
                    <button className="self-end md:self-auto px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        View All →
                    </button>
                </div>
                
                {claims.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px]">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Claim ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Policy</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {claims.slice(0, 5).map(claim => (
                                    <tr key={claim._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className="font-mono font-semibold text-gray-900">{claim.claimId}</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">{claim.insurance?.policyTitle || 'N/A'}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full capitalize ${getStatusBadgeClass(claim.currentStatus)}`}>
                                                {claim.currentStatus?.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">
                                            {new Date(claim.createdAt).toLocaleDateString('en-US', { 
                                                year: 'numeric', 
                                                month: 'short', 
                                                day: 'numeric' 
                                            })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="text-5xl mb-4">📭</div>
                        <p className="text-gray-500">No claims found</p>
                    </div>
                )}
            </div>
        </div>
    );
}
