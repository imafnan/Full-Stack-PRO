"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

interface ProjectItem {
  _id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  status: string;
  featured: boolean;
}

export default function AdminProjectsPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Full-Stack Projects");
  const [shortDescription, setShortDescription] = useState("");
  const [technologies, setTechnologies] = useState("Next.js, TypeScript, Node.js, MongoDB");

  const { data: projects = [] } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: () => apiRequest<ProjectItem[]>("/projects?scope=admin").then((r) => r.data),
  });

  const createProject = useMutation({
    mutationFn: () =>
      apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify({
          title,
          category,
          shortDescription,
          technologies: technologies.split(",").map((t) => t.trim()).filter(Boolean),
          status: "draft",
          featured: true,
        }),
      }),
    onSuccess: () => {
      setTitle("");
      setShortDescription("");
      qc.invalidateQueries({ queryKey: ["admin-projects"] });
    },
  });

  const publishProject = useMutation({
    mutationFn: (id: string) => apiRequest(`/projects/${id}`, { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-projects"] }),
  });

  const deleteProject = useMutation({
    mutationFn: (id: string) => apiRequest(`/projects/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-projects"] }),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Portfolio Projects CMS</h1>
        <p className="text-xs text-zinc-400">
          Create, publish, feature, and manage public portfolio case studies. Only published projects appear publicly.
        </p>
      </div>

      <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
        <h2 className="font-display text-lg font-bold">Add Portfolio Case Study</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title"
            className="rounded-xl border border-[#262626] bg-[#080808] px-4 py-2.5 text-xs"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#262626] bg-[#080808] px-4 py-2.5 text-xs"
          >
            <option>Full-Stack Projects</option>
            <option>Web Applications</option>
            <option>SaaS</option>
            <option>Websites</option>
            <option>E-commerce</option>
            <option>Dashboard Systems</option>
            <option>Custom Software</option>
          </select>
          <input
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Short summary (min 10 chars)"
            className="rounded-xl border border-[#262626] bg-[#080808] px-4 py-2.5 text-xs sm:col-span-2"
          />
          <input
            value={technologies}
            onChange={(e) => setTechnologies(e.target.value)}
            placeholder="Technologies (comma-separated)"
            className="rounded-xl border border-[#262626] bg-[#080808] px-4 py-2.5 text-xs sm:col-span-2"
          />
        </div>
        <button
          type="button"
          disabled={!title || shortDescription.length < 10 || createProject.isPending}
          onClick={() => createProject.mutate()}
          className="mt-4 rounded-full bg-[#801CFF] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
        >
          Save Draft Project
        </button>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((p) => (
          <div key={p._id} className="rounded-2xl border border-[#262626] bg-[#151515] p-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#801CFF]">{p.category}</span>
              <span className="rounded-full border border-[#262626] px-2.5 py-0.5 uppercase">
                {p.status}
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-bold">{p.title}</h3>
            <p className="mt-1 text-xs text-zinc-400">{p.shortDescription}</p>
            <div className="mt-4 flex gap-2">
              {p.status !== "published" ? (
                <button
                  type="button"
                  onClick={() => publishProject.mutate(p._id)}
                  className="rounded-full bg-[#801CFF] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Publish
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => deleteProject.mutate(p._id)}
                className="rounded-full border border-rose-500/40 px-3.5 py-1.5 text-xs text-rose-400"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
