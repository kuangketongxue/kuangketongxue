import projectsData from '@/data/projects.json';

type Project = {
  id: string;
  name: string;
  description: string;
  status: string;
  tech: string[];
  link: string;
};

const projects: Project[] = projectsData.projects;

export default function ProjectsPage() {
  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0a0a0f', color: '#e5e7eb', padding: '4rem 0' }}>
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>项目</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {projects.map((project) => (
            <div
              key={project.id}
              style={{ backgroundColor: '#13131a', border: '1px solid #1f1f2e', borderRadius: '1rem', padding: '1.5rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>{project.name}</h2>
                <span
                  style={{
                    fontSize: '0.75rem',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.25rem',
                    backgroundColor: project.status === 'deployed' ? 'rgba(34,197,94,0.2)' : 'rgba(99,102,241,0.2)',
                    color: project.status === 'deployed' ? '#4ade80' : '#6366f1',
                  }}
                >
                  {project.status}
                </span>
              </div>
              <p style={{ color: '#9ca3af', marginBottom: '1rem' }}>{project.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {project.tech.map((t) => (
                  <span
                    key={t}
                    style={{ fontSize: '0.75rem', backgroundColor: '#1f1f2e', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', color: '#d1d5db' }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
