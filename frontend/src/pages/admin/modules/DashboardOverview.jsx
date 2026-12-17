import React, { useEffect, useState } from 'react';
import {
  FolderGit2,
  Eye,
  Cpu,
  Briefcase,
  Mail,
  Users,
  Activity,
  Server,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { portfolioApi } from '../../../api/portfolioApi';
import { AdminHeader } from '../../../components/admin/AdminUi';

export function DashboardOverview({ onNavigate }) {
  const [data, setData] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([portfolioApi.getDashboard(), portfolioApi.getHealthAll().catch(() => null)])
      .then(([dash, h]) => {
        setData(dash);
        setHealth(h);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-16 text-center text-slate-400 font-mono text-sm">Loading dashboard telemetry...</div>;
  }

  const counts = data?.counts || {};
  const totals = data?.analytics?.totals || {};
  const dailySeries = data?.analytics?.dailySeries || [];
  const topProjects = data?.analytics?.topProjects || [];
  const recentActivities = data?.recentActivities || [];
  const recentInquiries = data?.recentInquiries || [];

  const statCards = [
    { label: 'Total Projects', value: counts.totalProjects ?? 0, sub: `${counts.publishedProjects ?? 0} published`, Icon: FolderGit2, color: 'text-blue-400', tab: 'projects' },
    { label: 'Technical Skills', value: counts.totalSkills ?? 0, sub: 'Managed dynamically', Icon: Cpu, color: 'text-violet-400', tab: 'skills' },
    { label: 'Experience Records', value: counts.totalExperiences ?? 0, sub: 'Career timeline', Icon: Briefcase, color: 'text-cyan-400', tab: 'experience' },
    { label: 'Contact Inquiries', value: counts.totalInquiries ?? 0, sub: `${counts.unreadInquiries ?? 0} unread`, Icon: Mail, color: 'text-emerald-400', tab: 'inquiries' },
    { label: 'Page Views', value: totals.total_page_views ?? 0, sub: `${totals.total_project_views ?? 0} project views`, Icon: Eye, color: 'text-amber-400', tab: 'dashboard' },
    { label: 'Unique Visitors', value: totals.unique_visitors ?? 0, sub: `${totals.total_resume_downloads ?? 0} resume downloads`, Icon: Users, color: 'text-pink-400', tab: 'resumes' },
  ];

  const servicesList = health?.services ? Object.entries(health.services) : [];

  return (
    <div className="space-y-8">
      <AdminHeader
        title="Dashboard Overview"
        subtitle="Real-time metrics, visitor analytics, microservices health, and audit stream."
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(({ label, value, sub, Icon, color, tab }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigate(tab)}
            className="glass-panel rounded-2xl p-5 border border-white/10 hover:border-blue-500/40 text-left transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-slate-400">{label}</span>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div className="font-display text-3xl font-bold text-white mt-2">{value}</div>
            <p className="text-xs text-slate-400 mt-1">{sub}</p>
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <h3 className="font-display font-semibold text-white mb-4">Visitor Traffic (Last 14 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries}>
                <defs>
                  <linearGradient id="pvGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickFormatter={(d) => d.slice(5)} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: 12 }} />
                <Area type="monotone" dataKey="page_views" name="Page Views" stroke="#3b82f6" fill="url(#pvGrad)" />
                <Area type="monotone" dataKey="project_views" name="Project Views" stroke="#8b5cf6" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <h3 className="font-display font-semibold text-white mb-4">Top Viewed Projects</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProjects}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: 12 }} />
                <Bar dataKey="view_count" name="Views" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activities & Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              Recent System Activities (RabbitMQ)
            </h3>
          </div>
          {recentActivities.length === 0 ? (
            <p className="text-sm text-slate-400">No activity logs recorded yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {recentActivities.map((act) => (
                <div key={act.id} className="p-3 rounded-xl bg-slate-900/70 border border-white/5 text-xs">
                  <div className="flex justify-between text-slate-400 font-mono">
                    <span className="text-blue-300">{act.service_name}</span>
                    <span>{new Date(act.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-200 mt-1">{act.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-5 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-400" />
              Recent Contact Inquiries
            </h3>
            <button onClick={() => onNavigate('inquiries')} className="text-xs text-blue-400 hover:underline">
              Open Inbox
            </button>
          </div>
          {recentInquiries.length === 0 ? (
            <p className="text-sm text-slate-400">No inquiries yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentInquiries.map((inq) => (
                <div key={inq.id} className="p-3 rounded-xl bg-slate-900/70 border border-white/5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-white">{inq.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] font-mono uppercase text-blue-300">
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-slate-300 mt-1 truncate">{inq.subject}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Microservices Health */}
      {servicesList.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <h3 className="font-display font-semibold text-white flex items-center gap-2 mb-4">
            <Server className="w-4 h-4 text-violet-400" />
            Microservices Mesh Status
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {servicesList.map(([name, info]) => {
              const healthy = info?.status === 'healthy';
              return (
                <div key={name} className="p-3 rounded-xl bg-slate-900/70 border border-white/10 flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-200 capitalize">{name}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${healthy ? 'bg-emerald-400' : 'bg-red-400'}`}
                    title={info?.status || 'unknown'}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
