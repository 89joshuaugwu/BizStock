import Link from "next/link";
import { ArrowLeft, PackageSearch } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
export default function NotFound(){
  return <main className="grid min-h-dvh place-items-center bg-bg p-5"><div className="biz-surface w-full max-w-lg p-8 text-center sm:p-12"><Link href="/"><Logo size={36}/></Link><div className="mx-auto mt-9 grid h-20 w-20 place-items-center rounded-[24px] bg-violet-50 text-violet"><PackageSearch className="h-9 w-9"/></div><p className="biz-kicker mt-7">Error 404</p><h1 className="mt-3 text-4xl font-semibold">Page not found.</h1><p className="mt-3 text-sm leading-relaxed text-text-secondary">The page may have moved or the link may be incorrect. You can return to your workspace or the home page.</p><div className="mt-7 flex flex-wrap justify-center gap-2"><Link href="/" className="biz-btn-secondary"><ArrowLeft className="h-4 w-4"/>Home</Link><Link href="/dashboard" className="biz-btn">Workspace</Link></div></div></main>;
}
