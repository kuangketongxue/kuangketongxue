export default function AboutPage() {
  return (
    <main className="min-h-screen bg-dark text-gray-100 py-16">
      <section className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-4xl font-bold mb-8">关于</h1>
        <div className="bg-dark-card border border-dark-border rounded-xl p-8">
          <h2 className="text-2xl font-semibold mb-4">我是谁</h2>
          <p className="text-gray-300 mb-4">
            我是狂客同学，一名高七复读生，AI 技术实践者。
            信奉第一性原理思维，用 AI 工具构建产品。
          </p>
          <p className="text-gray-300 mb-4">
            目标：高考 675 分冲清华，AI 技术主笔 25-40 万/年。
          </p>

          <h2 className="text-2xl font-semibold mb-4 mt-8">技能</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {['Claude Code', 'Codex', 'Next.js', 'Python', 'TypeScript', 'Electron', 'Stable Diffusion', 'Cloudflare Pages'].map((skill) => (
              <span
                key={skill}
                className="bg-dark-border px-3 py-1 rounded text-gray-300"
              >
                {skill}
              </span>
            ))}
          </div>

          <h2 className="text-2xl font-semibold mb-4 mt-8">联系</h2>
          <ul className="space-y-2 text-gray-300">
            <li>📧 kuangketongxue@gmail.com</li>
            <li>GitHub: @kuangketongxue</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
