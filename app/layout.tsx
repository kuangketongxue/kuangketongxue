import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '狂客同学 — 数字花园',
  description: '高七复读生 · AI 技术实践者 · 用第一性原理拆解问题',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body style={{ backgroundColor: '#0a0a0f', color: '#e5e7eb', fontFamily: 'Inter, system-ui, sans-serif', margin: 0 }}>
        {children}
      </body>
    </html>
  );
}
