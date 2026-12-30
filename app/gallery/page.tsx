"use client"

import { useState } from "react"
import { PageWrapper } from "../../components/page-wrapper"
import { ProductList, Product } from "../../components/product-list"
import { ImageGallery } from "../../components/image-gallery"
import {
  Activity,
  Bell,
  Bot,
  BotMessageSquare,
  CalendarClock,
  FlaskConical,
  Gauge,
  GitBranch,
  GitCompare,
  Github,
  ListChecks,
  ListTree,
  MessageSquare,
  Network,
  Smartphone,
  StickyNote,
  Terminal,
} from "lucide-react"

// /screenshots/ 는 데모 인스턴스(가짜 프로젝트)에서 찍은 화면, /changelog/<버전>/ 은 그 릴리스의 전후 그림이다.
// 옛 전체 화면 캡처(worktree-*.png·main-*.png 등)와 녹화 영상(.mp4)은 개인 경로·실제 프로젝트명이 보여 뺐다.
const products = [
  {
    id: "chat",
    title: "Chat",
    description: "Read an agent's answer as a conversation and reply to one part of it. New Claude Code and Codex sessions open here.",
    image: "/changelog/1.63.0/chat-reply-after.webp",
    logo: <MessageSquare />,
    badge: "New",
    galleryImages: [
      "/changelog/1.63.0/chat-reply-after-full.webp",
      "/screenshots/app-dashboard.webp",
    ]
  },
  {
    id: "work",
    title: "Work (Preview)",
    description: "Questions from your agents come first. Answer them in the list, and see your bots and leads as a tree or as teams.",
    image: "/changelog/1.67.0/work-tree-after.webp",
    logo: <ListTree />,
    badge: "New",
    galleryImages: [
      "/changelog/1.67.0/work-tree-after-full.webp",
      "/changelog/1.67.0/work-teams-after-full.webp",
    ]
  },
  {
    id: "inbox",
    title: "Inbox",
    description: "When an agent needs you to sign in, review or decide, its request waits here next to the conversation.",
    image: "/changelog/1.68.0/inbox-tab-after.webp",
    logo: <Bell />,
    badge: "New",
    galleryImages: [
      "/changelog/1.68.0/inbox-tab-after.webp",
    ]
  },
  {
    id: "bots",
    title: "Bots (Preview)",
    description: "Give a bot its own notes and list of work. Wake it yourself, on a schedule, or with a webhook.",
    image: "/changelog/1.63.0/bot-jobs-after.webp",
    logo: <BotMessageSquare />,
    badge: "New",
    galleryImages: [
      "/changelog/1.63.0/bot-jobs-after-full.webp",
      "/changelog/1.68.0/sidebar-leads-after-full.webp",
    ]
  },
  {
    id: "phone",
    title: "Phone",
    description: "Read and answer your agents over Tailscale. Clear the Inbox, run scheduled jobs and find messages you starred.",
    image: "/changelog/1.66.0/phone-stars-after.webp",
    logo: <Smartphone />,
    badge: "New",
    galleryImages: [
      "/changelog/1.63.0/phone-inbox-after.webp",
      "/changelog/1.63.0/phone-autocron-after.webp",
      "/changelog/1.66.0/phone-stars-after-full.webp",
    ]
  },
  {
    id: "checklists",
    title: "Checklists",
    description: "Keep a list that you and your agents both tick off (⌘⇧J). Star the ones that matter, or copy them for an agent.",
    image: "/changelog/1.68.0/checklist-star-after.webp",
    logo: <ListChecks />,
    badge: "New",
    galleryImages: [
      "/changelog/1.68.0/checklist-star-after-full.webp",
      "/changelog/1.68.0/checklist-copy-after-full.webp",
    ]
  },
  {
    id: "autocron",
    title: "Autocron",
    description: "Start an agent, wake a bot or run a script on a schedule. Find a job by name and run it right away.",
    image: "/changelog/1.65.0/autocron-search-after.webp",
    logo: <CalendarClock />,
    badge: "New",
    galleryImages: [
      "/changelog/1.65.0/autocron-search-after-full.webp",
    ]
  },
  {
    id: "system-monitor",
    title: "System Monitor",
    description: "See when your Mac slowed down, and which session or app was using it at that moment.",
    image: "/changelog/1.63.0/system-monitor-after.webp",
    logo: <Activity />,
    badge: "New",
    galleryImages: [
      "/changelog/1.63.0/system-monitor-after-full.webp",
    ]
  },
  {
    id: "ai-control-api",
    title: "AI Control API",
    description: "Let Claude Code, Codex or a script open sessions, send prompts and read the screen, in terminals you can watch and take over.",
    image: "/screenshots/ai-control-session.webp",
    logo: <Bot />,
    galleryImages: [
      "/screenshots/ai-control-session.webp",
      "/screenshots/settings-ai-control-api.webp",
    ]
  },
  {
    id: "diff-review",
    title: "Diff Review",
    description: "Review an agent's changes in the app, pick lines and send a comment straight back to it.",
    image: "/screenshots/diff-review.webp",
    logo: <GitCompare />,
    galleryImages: [
      "/screenshots/diff-review.webp",
    ]
  },
  {
    id: "usage-alerts",
    title: "Usage Alerts",
    description: "Get a warning before you reach a Claude Code or Codex limit. For Claude Code, first turn on Official Agent Hooks in Settings › Agents.",
    image: "/screenshots/settings-agents-lower.webp",
    logo: <Gauge />,
    galleryImages: [
      "/screenshots/settings-agents-lower.webp",
    ]
  },
  {
    id: "1",
    title: "Worktrees",
    description: "Give each agent its own Git worktree. Each one becomes a workspace with its own sessions.",
    image: "/screenshots/worktree-sidebar.webp",
    logo: <GitBranch />,
    galleryImages: [
      "/screenshots/worktree-sidebar.webp",
      "/screenshots/git-panel.webp",
    ]
  },
  {
    id: "2",
    title: "Git & GitHub",
    description: "Stage, commit, push and browse history from the Source Control panel.",
    image: "/screenshots/git-panel.webp",
    logo: <Github />,
    galleryImages: [
      "/screenshots/git-panel.webp",
      "/screenshots/diff-review.webp",
    ]
  },
  {
    id: "3",
    title: "Ports",
    description: "See which dev servers are listening in the bar at the bottom. Right-click a port to copy its URL or kill the process.",
    image: "/screenshots/dev-server.webp",
    logo: <Network />,
    galleryImages: [
      "/screenshots/dev-server.webp",
      "/port-1.png",
      "/port-2.png",
    ]
  },
  {
    id: "4",
    title: "Terminal Templates",
    description: "Claude Code, Codex, Antigravity and OpenCode are ready in the + menu. Save your own commands as templates too.",
    image: "/template-1.png",
    logo: <Terminal />,
    galleryImages: [
      "/template-1.png",
      "/template-2.png",
      "/template-3.png",
    ]
  },
  {
    id: "session-memo",
    title: "Session Memo",
    description: "Every session has its own memo pad (⌘J). Notes save as you type. Press ⌘6 to see them all in one place (Preview).",
    image: "/screenshots/session-memo.webp",
    logo: <StickyNote />,
    galleryImages: [
      "/screenshots/session-memo.webp",
      "/changelog/1.65.0/important-memos-after-full.webp",
    ]
  },
  {
    id: "5",
    title: "Playground",
    description: "Turn on Show Playground in Settings › Sidebar, then press New Playground for a scratch folder in Downloads.",
    image: "/screenshots/playground.webp",
    logo: <FlaskConical />,
    galleryImages: [
      "/screenshots/playground.webp",
    ]
  },
]

// Reusable Badge Component
function Badge({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="px-[14px] py-[6px] bg-white shadow-[0px_0px_0px_4px_rgba(55,50,47,0.05)] overflow-hidden rounded-[90px] flex justify-start items-center gap-[8px] border border-[rgba(2,6,23,0.08)] shadow-xs">
      <div className="w-[14px] h-[14px] relative overflow-hidden flex items-center justify-center">{icon}</div>
      <div className="text-center flex justify-center flex-col text-[#37322F] text-xs font-medium leading-3 font-sans">
        {text}
      </div>
    </div>
  )
}

export default function GalleryPage() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  return (
    <PageWrapper>
      {/* Bento Grid Section */}
      <div className="w-full border-b border-[rgba(55,50,47,0.12)] flex flex-col justify-center items-center">
        {/* Header Section */}
        <div className="self-stretch px-4 sm:px-6 md:px-8 lg:px-0 lg:max-w-[1060px] lg:w-[1060px] py-8 sm:py-12 md:py-16 border-b border-[rgba(55,50,47,0.12)] flex justify-center items-center gap-6">
          <div className="w-full max-w-[616px] lg:w-[616px] px-4 sm:px-6 py-4 sm:py-5 shadow-[0px_2px_4px_rgba(50,45,43,0.06)] overflow-hidden rounded-lg flex flex-col justify-start items-center gap-3 sm:gap-4 shadow-none">
            <Badge
              icon={
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="1" y="1" width="4" height="4" stroke="#37322F" strokeWidth="1" fill="none" />
                  <rect x="7" y="1" width="4" height="4" stroke="#37322F" strokeWidth="1" fill="none" />
                  <rect x="1" y="7" width="4" height="4" stroke="#37322F" strokeWidth="1" fill="none" />
                  <rect x="7" y="7" width="4" height="4" stroke="#37322F" strokeWidth="1" fill="none" />
                </svg>
              }
              text="Gallery"
            />
            <h1 className="w-full max-w-[598.06px] lg:w-[598.06px] text-center flex justify-center flex-col text-[#49423D] text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold leading-tight md:leading-[60px] font-sans tracking-tight">
              See CLI Manager
            </h1>
            <div className="self-stretch text-center text-[#605A57] text-sm sm:text-base font-normal leading-6 sm:leading-7 font-sans">
              Explore our innovative tools and interfaces designed
              <br />
              to enhance your AI-powered workflows.
            </div>
          </div>
        </div>

        {/* Product Grid Section */}
        <div className="self-stretch px-4 sm:px-6 md:px-8 lg:px-0 lg:max-w-[1060px] lg:w-[1060px] py-8 sm:py-12 md:py-16 flex flex-col justify-start items-center gap-12">
           <ProductList
             products={products}
             onProductClick={(product) => setSelectedProduct(product)}
           />
        </div>
      </div>

      <ImageGallery
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        images={selectedProduct?.galleryImages || []}
        title={selectedProduct?.title}
        description={selectedProduct?.description}
      />
    </PageWrapper>
  )
}
