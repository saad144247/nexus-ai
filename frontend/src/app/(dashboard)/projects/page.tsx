'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, CheckCircle2, FolderKanban } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { ProjectItem } from '@/types';
import { useDashboardStore } from '@/store/useDashboardStore';

export default function ProjectsPage() {
  const { showToast } = useDashboardStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [ownerName, setOwnerName] = useState('Alex Carter');
  const [arrImpact, setArrImpact] = useState('25000');
  const [dueDate, setDueDate] = useState('Dec 15, 2026');
  const [submitting, setSubmitting] = useState(false);

  const {
    data: projects = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['projects'],
    queryFn: () => apiFetch<ProjectItem[]>('/projects'),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await apiFetch('/projects', {
        method: 'POST',
        body: JSON.stringify({
          name,
          description,
          owner_name: ownerName,
          arr_impact: Number(arrImpact),
          due_date: dueDate,
        }),
      });
      setName('');
      setDescription('');
      showToast('New revenue project added to PostgreSQL');
      refetch();
    } catch (err: unknown) {
      showToast((err as Error).message || 'Could not create initiative');
    } finally {
      setSubmitting(false);
    }
  };

  const markComplete = async (id: string) => {
    try {
      await apiFetch(`/projects/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Completed', progress: 100 }),
      });
      showToast('Project marked as Completed');
      refetch();
    } catch (err: unknown) {
      showToast((err as Error).message || 'Could not update project');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 min-w-0">
      <div className="lg:col-span-2 space-y-4 min-w-0">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 bg-white rounded-2xl border border-slate-200/70"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="bg-white rounded-2xl p-6 border border-rose-200/80 text-center">
            <p className="text-sm font-semibold text-rose-600">
              Unable to load growth initiatives right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 px-4 py-2 rounded-xl bg-[#5B5CE6] text-white text-xs font-semibold hover:bg-indigo-600"
            >
              Retry
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 text-center">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#5B5CE6] flex items-center justify-center mx-auto mb-3">
              <FolderKanban className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              No revenue initiatives yet
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Use the New Revenue Initiative form to add your first ARR growth project.
            </p>
          </div>
        ) : (
          projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/70 shadow-xs min-w-0"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 break-words">
                      {proj.name}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                        proj.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-indigo-50 text-[#5B5CE6]'
                      }`}
                    >
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 break-words">
                    {proj.description}
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-xl shrink-0 self-start">
                  +${Number(proj.arr_impact).toLocaleString()} ARR
                </span>
              </div>

              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                  <span className="truncate">
                    Lead: <strong className="text-slate-700">{proj.owner_name}</strong> • Due{' '}
                    {proj.due_date}
                  </span>
                  <span className="font-semibold shrink-0">{proj.progress}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#5B5CE6] rounded-full transition-all"
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
              </div>

              {proj.status !== 'Completed' && (
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => markComplete(proj.id)}
                    className="text-xs font-semibold text-[#5B5CE6] hover:underline flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark Complete
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Create Project Form */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/70 h-fit min-w-0">
        <h3 className="text-base font-bold text-slate-900 mb-1">
          New Revenue Initiative
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Track product launches tied to ARR expansion
        </p>

        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Initiative Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Annual Plan Discount Flow"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Encourage monthly Growth users to switch to annual billing..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ARR Impact ($)
              </label>
              <input
                type="number"
                required
                value={arrImpact}
                onChange={(e) => setArrImpact(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Date
              </label>
              <input
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Owner
            </label>
            <input
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#5B5CE6] text-white text-xs font-semibold hover:bg-indigo-600 disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />{' '}
            {submitting ? 'Creating...' : 'Create Initiative'}
          </button>
        </form>
      </div>
    </div>
  );
}