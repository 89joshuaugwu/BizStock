import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { getWhatsAppLink } from "@/lib/config";
import { getPlatformConfigServer } from "@/lib/platform-config";
import { ArrowUpRight } from "lucide-react";
export async function PublicShell({children}:{children:ReactNode}){
  const config=await getPlatformConfigServer(),contact=getWhatsAppLink(config.whatsappNumber,config.whatsappMessage);
  return <div className="flex min-h-dvh flex-col bg-white">
    <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-8"><Link href="/" aria-label="BizStock home"><Logo size={34}/></Link><nav aria-label="Public navigation" className="hidden items-center gap-8 text-sm font-medium text-text-secondary md:flex"><Link href="/#features" className="hover:text-violet">Features</Link><Link href="/#how-it-works" className="hover:text-violet">How it works</Link><Link href="/#faq" className="hover:text-violet">FAQs</Link></nav><div className="flex items-center gap-2 sm:gap-3"><Link href="/auth/login" className="px-2 py-3 text-sm font-semibold hover:text-violet">Log in</Link><Link href={contact} target="_blank" rel="noopener noreferrer" className="biz-btn whitespace-nowrap">Get started <ArrowUpRight className="hidden h-4 w-4 sm:block"/></Link></div></div>
    </header>
    <main className="flex-1">{children}</main>
    <footer className="border-t border-border bg-[#F7F7FB]"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.5fr_1fr_1fr]"><div><Link href="/"><Logo size={32}/></Link><p className="mt-4 max-w-xs text-sm leading-relaxed text-text-secondary">One workspace for inventory, purchases and sales. Built for the day-to-day needs of small businesses.</p></div><div className="flex flex-col items-start gap-3 text-sm"><p className="font-semibold">Product</p><Link href="/#features" className="text-text-secondary hover:text-violet">Features</Link><Link href="/#how-it-works" className="text-text-secondary hover:text-violet">How it works</Link><Link href="/auth/login" className="text-text-secondary hover:text-violet">Workspace login</Link></div><div className="flex flex-col items-start gap-3 text-sm"><p className="font-semibold">Support</p><Link href={contact} target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-violet">Contact us</Link><Link href="/#faq" className="text-text-secondary hover:text-violet">FAQs</Link><Link href="/admin/login" className="text-text-secondary hover:text-violet">Platform admin</Link></div></div><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 border-t border-border px-5 py-5 text-xs text-text-secondary sm:px-8"><span>© {new Date().getFullYear()} BizStock.</span><span>Inventory made practical.</span></div></footer>
  </div>;
}
