import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import Sidebar from '../components/Sidebar';
import PageEditor from '../components/PageEditor';
import TasksView from '../components/TasksView';

// Main application shell containing sidebar, page editor and tasks view.
export default function DashboardPage() {
  const { token, logout, user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [projects, setProjects] = useState([]);
  const [pages, setPages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedPageId, setSelectedPageId] = useState('');
  const [selectedPage, setSelectedPage] = useState(null);

  useEffect(() => {
    const loadWorkspaces = async () => {
      const data = await apiRequest('/workspaces', { token });
      setWorkspaces(data);
      if (data[0]) setSelectedWorkspaceId(data[0].id);
    };
    loadWorkspaces().catch(console.error);
  }, [token]);

  useEffect(() => {
    if (!selectedWorkspaceId) return;
    apiRequest(`/projects/workspace/${selectedWorkspaceId}`, { token }).then(setProjects).catch(console.error);
    apiRequest(`/tasks/workspace/${selectedWorkspaceId}`, { token }).then(setTasks).catch(console.error);
  }, [selectedWorkspaceId, token]);

  useEffect(() => {
    if (!selectedProjectId) return;
    apiRequest(`/pages/project/${selectedProjectId}`, { token }).then(setPages).catch(console.error);
  }, [selectedProjectId, token]);

  useEffect(() => {
    if (!selectedPageId) return;
    apiRequest(`/pages/${selectedPageId}`, { token }).then(setSelectedPage).catch(console.error);
  }, [selectedPageId, token]);

  const refreshPage = () => {
    if (!selectedPageId) return;
    apiRequest(`/pages/${selectedPageId}`, { token }).then(setSelectedPage).catch(console.error);
  };

  return (
    <div className="layout">
      <Sidebar
        workspaces={workspaces}
        projects={projects}
        pages={pages}
        selectedWorkspaceId={selectedWorkspaceId}
        selectedProjectId={selectedProjectId}
        selectedPageId={selectedPageId}
        onSelectWorkspace={(id) => {
          setSelectedWorkspaceId(id);
          setSelectedProjectId('');
          setSelectedPageId('');
          setSelectedPage(null);
          setPages([]);
        }}
        onSelectProject={(id) => {
          setSelectedProjectId(id);
          setSelectedPageId('');
          setSelectedPage(null);
        }}
        onSelectPage={setSelectedPageId}
        onAddProject={async (name) => {
          await apiRequest('/projects', { token, method: 'POST', body: { workspaceId: selectedWorkspaceId, name } });
          const data = await apiRequest(`/projects/workspace/${selectedWorkspaceId}`, { token });
          setProjects(data);
        }}
        onAddPage={async (title) => {
          await apiRequest('/pages', { token, method: 'POST', body: { projectId: selectedProjectId, title } });
          const data = await apiRequest(`/pages/project/${selectedProjectId}`, { token });
          setPages(data);
        }}
      />

      <main className="content">
        <header className="topbar">
          <span>{user?.name}</span>
          <button onClick={logout}>Logout</button>
        </header>

        <PageEditor
          page={selectedPage}
          onAddBlock={async (type, content) => {
            await apiRequest(`/pages/${selectedPageId}/blocks`, { token, method: 'POST', body: { type, content } });
            refreshPage();
          }}
          onUpdateBlock={async (blockId, type, content) => {
            await apiRequest(`/pages/blocks/${blockId}`, { token, method: 'PUT', body: { type, content } });
            refreshPage();
          }}
          onReorder={async (blockIds) => {
            await apiRequest(`/pages/${selectedPageId}/reorder`, { token, method: 'PUT', body: { blockIds } });
            refreshPage();
          }}
        />

        <TasksView
          tasks={tasks}
          onCreateTask={async (task) => {
            await apiRequest('/tasks', {
              token,
              method: 'POST',
              body: { workspaceId: selectedWorkspaceId, pageId: selectedPageId || null, ...task }
            });
            const data = await apiRequest(`/tasks/workspace/${selectedWorkspaceId}`, { token });
            setTasks(data);
          }}
          onUpdateTask={async (taskId, body) => {
            await apiRequest(`/tasks/${taskId}`, { token, method: 'PUT', body });
            const data = await apiRequest(`/tasks/workspace/${selectedWorkspaceId}`, { token });
            setTasks(data);
          }}
        />
      </main>
    </div>
  );
}
