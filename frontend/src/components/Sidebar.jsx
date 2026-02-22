import { useState } from 'react';

// Left sidebar navigation for workspaces, projects and pages.
export default function Sidebar({ workspaces, projects, pages, onSelectWorkspace, onSelectProject, onSelectPage, onAddProject, onAddPage, selectedWorkspaceId, selectedProjectId, selectedPageId }) {
  const [projectName, setProjectName] = useState('');
  const [pageTitle, setPageTitle] = useState('');

  return (
    <aside className="sidebar">
      <h2>TaskManager</h2>
      <section>
        <h3>Workspaces</h3>
        {workspaces.map((w) => (
          <button key={w.id} className={selectedWorkspaceId === w.id ? 'active' : ''} onClick={() => onSelectWorkspace(w.id)}>
            {w.name}
          </button>
        ))}
      </section>

      <section>
        <h3>Projects</h3>
        {projects.map((p) => (
          <button key={p.id} className={selectedProjectId === p.id ? 'active' : ''} onClick={() => onSelectProject(p.id)}>
            {p.name}
          </button>
        ))}
        <div className="inline-form">
          <input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="New project" />
          <button onClick={() => { if (projectName.trim()) { onAddProject(projectName.trim()); setProjectName(''); } }}>+</button>
        </div>
      </section>

      <section>
        <h3>Pages</h3>
        {pages.map((p) => (
          <button key={p.id} className={selectedPageId === p.id ? 'active' : ''} onClick={() => onSelectPage(p.id)}>
            {p.title}
          </button>
        ))}
        <div className="inline-form">
          <input value={pageTitle} onChange={(e) => setPageTitle(e.target.value)} placeholder="New page" />
          <button onClick={() => { if (pageTitle.trim()) { onAddPage(pageTitle.trim()); setPageTitle(''); } }}>+</button>
        </div>
      </section>
    </aside>
  );
}
