import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "자동화 갤러리 | 부산 자동화 도크",
  description: "수강생이 만든 자동화 프로그램을 기록하고 공유하는 부산의 오픈 도크",
  metadataBase: new URL("https://busan-automation-dock.vercel.app"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
