import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-dark text-gray-100">
      {/* 状态面板 */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            狂客同学
          </h1>
          <p className="text-xl text-gray-400 mb-2">
            高七复读生 · AI 技术实践者 · 目标 675 分冲清华
          </p>
          <p className="text-gray-500">
            用第一性原理拆解问题，用 AI 工具构建产品
          </p>
        </div>

        {/* 当前状态 */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6 mb-8 max-w-2xl mx-auto">
          <h2 className="text-lg font-semibold mb-4 text-accent">现在</h2>
          <ul className="space-y-2 text-gray-300">
            <li>📚 高考复读冲刺中</li>
            <li>🤖 构建 AI 技术作品集</li>
            <li>💪 每日分段健身</li>
            <li>✍️ 漫剧创作 + 记忆系统维护</li>
          </ul>
        </div>

        {/* 导航 */}
        <div className="flex justify-center gap-4 flex-wrap">
          <Link
            href="/projects"
            className="px-6 py-3 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition"
          >
            项目
          </Link>
          <Link
            href="/timeline"
            className="px-6 py-3 bg-accent/20 text-accent rounded-lg hover:bg-accent/30 transition"
          >
            时间线
          </Link>
          <Link
            href="/about"
            className="px-6 py-3 bg-dark-card border border-dark-border rounded-lg hover:border-primary transition"
          >
            关于
          </Link>
        </div>
      </section>
    </main>
  );
}
