"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

// R2 다운로드 URL
const DOWNLOAD_URLS = {
  arm64: "https://pub-dc249db286af4c1991fedf690157891d.r2.dev/cli-manager-1.61.0-arm64.dmg",
  x64: "https://pub-dc249db286af4c1991fedf690157891d.r2.dev/cli-manager-1.61.0-x64.dmg",
}

// 드롭다운에 보여 줄 버전 — URL 에서 뽑는다. 릴리즈 스크립트(CLImanger/scripts/post-release.cjs)는
// URL 의 `cli-manager-<버전>-` 문자열만 바꾸므로, 버전을 따로 적어 두면 그 갱신에서 빠진다.
const DOWNLOAD_VERSION = /cli-manager-(\d+\.\d+\.\d+)-/.exec(DOWNLOAD_URLS.arm64)?.[1] ?? ""

const GITHUB_URL = "https://github.com/woorichicken/CLI_manager"

// 에이전트가 앱을 조종하는 API 가이드 — 헤더 맨 위(넓은 화면)와 Resources 메뉴(좁은 화면·모바일) 두 곳에서 연다(제보 3ee2d0ba)
const API_DOCS_HREF = "/docs/ai-control-api"

// 네비게이션 메뉴 데이터
const NAV_MENUS = {
  resources: {
    label: "Resources",
    items: [
      { href: "/docs", label: "Docs" },
      { href: "/guides", label: "Workflow guides" },
      { href: API_DOCS_HREF, label: "AI Control API" },
      { href: "/docs/how-it-runs", label: "How agents run" },
      { href: "/docs/plugins", label: "Plugins" },
      { href: "/docs/remote-hosts", label: "Remote hosts" },
      { href: "/gallery", label: "Gallery" },
      { href: "/changelog", label: "Changelog" },
    ],
  },
  community: {
    label: "Community",
    items: [
      { href: "/roadmap", label: "Roadmap" },
      { href: "/feedback", label: "Feedback" },
    ],
  },
  compare: {
    label: "Compare",
    items: [
      { href: "/compare/antigravity-cursor", label: "vs Antigravity, Cursor, etc" },
      { href: "/compare/cli-agents", label: "vs Claude Code, etc" },
    ],
  },
}

type MenuKey = keyof typeof NAV_MENUS

export function SiteHeader() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isDownloadOpen, setIsDownloadOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<MenuKey | null>(null)
  const [mobileExpandedMenu, setMobileExpandedMenu] = useState<MenuKey | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isSidebarOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setIsSidebarOpen(false)
      menuButtonRef.current?.focus()
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [isSidebarOpen])

  // 드롭다운 hover 처리
  const handleMouseEnter = (menu: MenuKey) => setActiveDropdown(menu)
  const handleMouseLeave = () => setActiveDropdown(null)

  return (
    <>
      <div className="w-full h-12 sm:h-14 md:h-16 lg:h-[84px] absolute left-0 top-0 flex justify-center items-center z-50 px-6 sm:px-8 md:px-12 lg:px-0">
        <div className="w-full h-0 absolute left-0 top-6 sm:top-7 md:top-8 lg:top-[42px] border-t border-[rgba(55,50,47,0.12)] shadow-[0px_1px_0px_white]"></div>

        <div className="w-full max-w-[calc(100%-32px)] sm:max-w-[calc(100%-48px)] md:max-w-[calc(100%-64px)] lg:max-w-[780px] lg:w-[780px] h-10 sm:h-11 md:h-12 py-1.5 sm:py-2 px-3 sm:px-4 md:px-4 pr-2 sm:pr-3 bg-[#F7F5F3] backdrop-blur-sm shadow-[0px_0px_0px_2px_white] rounded-[50px] flex justify-between items-center relative z-30">
          {/* 햄버거 버튼 - 왼쪽. 1024px 미만에서 보인다 — 640~1023px 에 메뉴 3개 + GitHub + Download 를 다 펼치면
              알약보다 120~140px 넓어 Download 가 잘렸다(640px 에서 142px · 768px 에서 120px 초과, 2026-11-22 실측) */}
          <button
            ref={menuButtonRef}
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden flex flex-col justify-center items-center w-8 h-8 rounded-full hover:bg-[rgba(55,50,47,0.05)] transition-all duration-200"
            aria-label="Open menu"
            aria-expanded={isSidebarOpen}
            aria-controls="mobile-nav"
          >
            <span className="block w-4 h-0.5 bg-[#2F3037]"></span>
            <span className="block w-4 h-0.5 bg-[#2F3037] my-1"></span>
            <span className="block w-4 h-0.5 bg-[#2F3037]"></span>
          </button>

          {/* 로고 - 640px 미만에서 가운데, 그 위로는 왼쪽(1024px 미만은 햄버거 바로 옆) */}
          <div className="flex justify-center items-center sm:flex-1 sm:justify-start">
            <Link href="/" className="flex justify-start items-center gap-2 cursor-pointer">
              <div className="w-6 h-6 sm:w-7 sm:h-7 relative rounded-md overflow-hidden shadow-sm border border-[rgba(55,50,47,0.08)]">
                <img src="/solhun-icon.png" alt="Solhun Logo" className="object-cover w-full h-full" />
              </div>
              <div className="flex flex-col justify-center text-[#2F3037] text-sm sm:text-base md:text-lg lg:text-xl font-medium leading-5 font-sans">
                solhun
              </div>
            </Link>

            {/* 데스크탑 네비게이션 - 드롭다운 메뉴들 */}
            <div className="pl-5 hidden lg:flex flex-row gap-2">
              {(Object.keys(NAV_MENUS) as MenuKey[]).map((menuKey) => (
                <div
                  key={menuKey}
                  className="relative"
                  onMouseEnter={() => handleMouseEnter(menuKey)}
                  onMouseLeave={handleMouseLeave}
                >
                  <button className="flex items-center gap-1 cursor-pointer px-3 py-2 rounded-full hover:bg-[rgba(55,50,47,0.05)] transition-all duration-200">
                    <span className="text-[rgba(49,45,43,0.80)] text-xs md:text-[13px] font-medium leading-[14px] font-sans">
                      {NAV_MENUS[menuKey].label}
                    </span>
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`text-[rgba(49,45,43,0.60)] transition-transform duration-200 ${activeDropdown === menuKey ? 'rotate-180' : ''}`}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {/* 드롭다운 메뉴 */}
                  {activeDropdown === menuKey && (
                    <div className="absolute left-0 top-full pt-2">
                      <div className="w-44 bg-white rounded-xl shadow-lg border border-[rgba(55,50,47,0.12)] overflow-hidden py-1">
                        {NAV_MENUS[menuKey].items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="block px-4 py-2.5 text-sm text-[#2F3037] hover:bg-[rgba(55,50,47,0.05)] transition-colors"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* API Docs — 드롭다운 없이 바로 가는 링크. 펼친 메뉴(1024px 이상)에만 있고,
                  그 아래 폭에서는 햄버거 메뉴의 Resources › AI Control API 로 간다 */}
              <Link
                href={API_DOCS_HREF}
                className="hidden lg:flex items-center whitespace-nowrap px-3 py-2 rounded-full hover:bg-[rgba(55,50,47,0.05)] transition-all duration-200 text-[rgba(49,45,43,0.80)] text-xs md:text-[13px] font-medium leading-[14px] font-sans"
              >
                API Docs
              </Link>
            </div>
          </div>

          {/* GitHub Button */}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden lg:flex justify-center items-center gap-1.5 px-3 py-2 rounded-full border border-[rgba(55,50,47,0.2)] text-[#37322F] hover:bg-[rgba(55,50,47,0.06)] transition-all duration-200 mr-2"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span className="text-xs md:text-[13px] font-medium leading-[14px] font-sans">GitHub</span>
          </a>

          {/* Desktop Download Button with Dropdown */}
          <div className="hidden sm:block relative">
            <button
              onClick={() => setIsDownloadOpen(!isDownloadOpen)}
              className="flex justify-center items-center gap-1.5 cursor-pointer px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-green-500 text-white hover:opacity-90 transition-all duration-200 shadow-md"
            >
              <span className="text-xs md:text-[13px] font-medium leading-[14px] font-sans">
                Download
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-200 ${isDownloadOpen ? 'rotate-180' : ''}`}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {/* Download Dropdown Menu */}
            {isDownloadOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsDownloadOpen(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-[rgba(55,50,47,0.12)] overflow-hidden z-50 py-1">
                  {DOWNLOAD_VERSION && (
                    <div className="px-4 pt-2 pb-1 text-[11px] font-medium text-[rgba(55,50,47,0.55)] font-sans">
                      Latest · v{DOWNLOAD_VERSION}
                    </div>
                  )}
                  <a
                    href={DOWNLOAD_URLS.arm64}
                    download
                    onClick={(e) => {
                      e.stopPropagation()
                      setTimeout(() => setIsDownloadOpen(false), 100)
                    }}
                    className="block w-full text-left px-4 py-2.5 text-sm text-[#2F3037] hover:bg-[rgba(55,50,47,0.05)] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span>macOS (Apple Silicon)</span>
                      <span className="text-[10px] text-gray-400">ARM64</span>
                    </div>
                  </a>
                  <div className="h-[1px] bg-[rgba(55,50,47,0.08)] mx-2"></div>
                  <a
                    href={DOWNLOAD_URLS.x64}
                    download
                    onClick={(e) => {
                      e.stopPropagation()
                      setTimeout(() => setIsDownloadOpen(false), 100)
                    }}
                    className="block w-full text-left px-4 py-2.5 text-sm text-[#2F3037] hover:bg-[rgba(55,50,47,0.05)] transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span>macOS (Intel)</span>
                      <span className="text-[10px] text-gray-400">x64</span>
                    </div>
                  </a>
                </div>
              </>
            )}
          </div>

          {/* 모바일: 오른쪽 빈 공간 (균형용) */}
          <div className="w-8 sm:hidden"></div>
        </div>
      </div>

      {/* 사이드바 오버레이 (1024px 미만) */}
      <div
        className={`lg:hidden fixed inset-0 bg-black/30 z-[100] transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* 사이드바 - 왼쪽에서 슬라이드 (1024px 미만) */}
      <div
        id="mobile-nav"
        className={`lg:hidden fixed left-0 top-0 bottom-0 w-[280px] bg-[#F7F5F3] z-[101] shadow-2xl transition-transform duration-300 ease-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* 사이드바 헤더 */}
        <div className="flex items-center justify-between p-4 border-b border-[rgba(55,50,47,0.12)]">
          <Link href="/" onClick={() => setIsSidebarOpen(false)} className="flex items-center gap-2">
            <div className="w-7 h-7 relative rounded-md overflow-hidden shadow-sm border border-[rgba(55,50,47,0.08)]">
              <img src="/solhun-icon.png" alt="Solhun Logo" className="object-cover w-full h-full" />
            </div>
            <span className="text-[#2F3037] text-lg font-medium font-sans">solhun</span>
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[rgba(55,50,47,0.05)] transition-colors"
            aria-label="Close menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2F3037" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* 사이드바 메뉴 */}
        <div className="p-4 flex flex-col gap-2 overflow-y-auto h-[calc(100%-140px)]">
          {(Object.keys(NAV_MENUS) as MenuKey[]).map((menuKey) => (
            <div key={menuKey}>
              <button
                onClick={() => setMobileExpandedMenu(mobileExpandedMenu === menuKey ? null : menuKey)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-[#2F3037] text-sm font-medium hover:bg-[rgba(55,50,47,0.05)] transition-all duration-200"
              >
                <span>{NAV_MENUS[menuKey].label}</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`text-[rgba(49,45,43,0.60)] transition-transform duration-200 ${mobileExpandedMenu === menuKey ? 'rotate-180' : ''}`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* 확장된 하위 메뉴 — 항목 6개(Resources: 한 줄 40px + 간격 4px + 위아래 4px = 268px)가 다 보이도록 max-h-72(288px). max-h-60 은 6개에서 잘리고, max-h-40 이면 네 번째가 잘린다 */}
              <div
                className={`overflow-hidden transition-all duration-200 ${mobileExpandedMenu === menuKey ? 'max-h-72 opacity-100' : 'max-h-0 opacity-0'}`}
              >
                <div className="pl-4 py-1 flex flex-col gap-1">
                  {NAV_MENUS[menuKey].items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      className="px-4 py-2.5 rounded-lg text-[rgba(49,45,43,0.80)] text-sm hover:bg-[rgba(55,50,47,0.05)] hover:text-[#2F3037] transition-all duration-200"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {/* GitHub — 알약의 GitHub 버튼은 1024px 이상에서만 보여서, 그 아래 폭에서는 여기서 연다 */}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsSidebarOpen(false)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-[#2F3037] text-sm font-medium hover:bg-[rgba(55,50,47,0.05)] transition-all duration-200"
          >
            <span>GitHub</span>
            <span aria-hidden="true" className="text-[rgba(49,45,43,0.60)]">↗</span>
          </a>
        </div>

        {/* 사이드바 하단 - Download */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[rgba(55,50,47,0.12)] bg-[#F7F5F3]">
          <p className="px-4 text-xs font-semibold text-[rgba(49,45,43,0.50)] uppercase tracking-wider mb-2">Download{DOWNLOAD_VERSION && <span className="normal-case"> · v{DOWNLOAD_VERSION}</span>}</p>
          <a
            href={DOWNLOAD_URLS.arm64}
            download
            onClick={() => setTimeout(() => setIsSidebarOpen(false), 100)}
            className="block w-full text-left px-4 py-2.5 rounded-xl text-[rgba(49,45,43,0.80)] text-sm font-medium hover:bg-[rgba(55,50,47,0.05)] hover:text-[#2F3037] transition-all duration-200"
          >
            <div className="flex justify-between items-center">
              <span>macOS (Apple Silicon)</span>
              <span className="text-[10px] bg-[rgba(55,50,47,0.08)] px-1.5 py-0.5 rounded text-[rgba(49,45,43,0.60)]">ARM64</span>
            </div>
          </a>
          <a
            href={DOWNLOAD_URLS.x64}
            download
            onClick={() => setTimeout(() => setIsSidebarOpen(false), 100)}
            className="block w-full text-left px-4 py-2.5 rounded-xl text-[rgba(49,45,43,0.80)] text-sm font-medium hover:bg-[rgba(55,50,47,0.05)] hover:text-[#2F3037] transition-all duration-200"
          >
            <div className="flex justify-between items-center">
              <span>macOS (Intel)</span>
              <span className="text-[10px] bg-[rgba(55,50,47,0.08)] px-1.5 py-0.5 rounded text-[rgba(49,45,43,0.60)]">x64</span>
            </div>
          </a>
        </div>
      </div>
    </>
  )
}
