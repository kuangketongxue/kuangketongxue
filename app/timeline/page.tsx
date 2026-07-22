import timelineData from '@/data/timeline.json';

type TimelineItem = {
  date: string;
  title: string;
  description: string;
};

const timeline: TimelineItem[] = timelineData.timeline;

export default function TimelinePage() {
  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0a0a0f', color: '#e5e7eb', padding: '4rem 0' }}>
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '2rem' }}>时间线</h1>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {timeline.map((item, index) => (
            <div key={index} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '12px', height: '12px', backgroundColor: '#6366f1', borderRadius: '50%' }} />
                {index < timeline.length - 1 && (
                  <div style={{ width: '2px', flex: 1, backgroundColor: '#1f1f2e' }} />
                )}
              </div>
              <div style={{ backgroundColor: '#13131a', border: '1px solid #1f1f2e', borderRadius: '1rem', padding: '1rem', flex: 1 }}>
                <span style={{ fontSize: '0.875rem', color: '#22d3ee' }}>{item.date}</span>
                <h2 style={{ fontSize: '1.125rem', fontWeight: '600', marginTop: '0.25rem' }}>{item.title}</h2>
                <p style={{ color: '#9ca3af', marginTop: '0.25rem' }}>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
