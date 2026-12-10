"use client";
import { useEffect,useRef,type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence,motion } from "framer-motion";
import { X } from "lucide-react";
interface ModalProps {open:boolean;onClose:()=>void;title?:string;children:ReactNode;maxWidth?:string;}
export function Modal({open,onClose,title,children,maxWidth="max-w-md"}:ModalProps){
  const panel=useRef<HTMLDivElement>(null),close=useRef(onClose);
  useEffect(()=>{close.current=onClose;},[onClose]);
  useEffect(()=>{
    if(!open)return;
    const previous=document.activeElement as HTMLElement|null,oldOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    const id=requestAnimationFrame(()=>panel.current?.focus());
    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape"){e.preventDefault();close.current();return;}
      if(e.key!=="Tab"||!panel.current)return;
      const nodes=Array.from(panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')).filter(n=>n.getClientRects().length>0);
      const first=nodes[0],last=nodes[nodes.length-1];
      if(!first){e.preventDefault();return;}
      if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel.current)){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    };
    document.addEventListener("keydown",key);
    return()=>{cancelAnimationFrame(id);document.removeEventListener("keydown",key);document.body.style.overflow=oldOverflow;previous?.focus();};
  },[open]);
  if(typeof document==="undefined")return null;
  return createPortal(<AnimatePresence>{open&&<div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-5"><motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.16}} onClick={onClose} className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"/><motion.div ref={panel} tabIndex={-1} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} exit={{opacity:0,y:16}} transition={{duration:.18}} className={"relative z-10 max-h-[90dvh] w-full overflow-y-auto rounded-t-[24px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl outline-none sm:rounded-[24px] sm:p-7 "+maxWidth} role="dialog" aria-modal="true" aria-label={title||"Dialog"}><div className="mb-5 flex items-center justify-between gap-3 border-b border-border pb-4">{title&&<h2 className="text-xl font-semibold">{title}</h2>}<button type="button" onClick={onClose} aria-label="Close dialog" className="ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-50 text-text-secondary hover:bg-slate-100"><X className="h-5 w-5"/></button></div>{children}</motion.div></div>}</AnimatePresence>,document.body);
}
