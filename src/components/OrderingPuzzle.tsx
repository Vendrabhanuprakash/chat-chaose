import React, { useState } from 'react';
import { Check, RotateCcw, ListOrdered } from 'lucide-react';
import type { OrderingPuzzle as Puzzle } from '../engine/types';
import { isCorrectOrder } from '../engine/engine';

export function OrderingPuzzle({puzzle, solved, onSolve}: {puzzle: Puzzle; solved:boolean; onSolve:()=>void}) {
  const [selection,setSelection] = useState<string[]>([]);
  const [feedback,setFeedback] = useState('');
  if (solved) return <div className="cc-puzzle-success" role="status"><Check className="w-5 h-5 shrink-0" /><span>{puzzle.successText}</span></div>;
  return <section className="cc-puzzle" aria-label={puzzle.title}>
    <div className="flex items-center gap-2"><ListOrdered className="w-5 h-5 text-[var(--teal)]" /><h3 className="font-bold text-sm">{puzzle.title}</h3></div>
    <p className="text-xs text-[var(--text-secondary)]">{puzzle.prompt}</p>
    <div className="grid gap-1.5">
      {puzzle.items.map(item => {
        const index = selection.indexOf(item.id);
        return <button type="button" key={item.id} aria-pressed={index>=0} className="cc-puzzle-item" onClick={()=>{setFeedback('');setSelection(prev=>prev.includes(item.id)?prev.filter(id=>id!==item.id):[...prev,item.id]);}}>
          <span className="cc-order-number">{index>=0 ? index+1 : '—'}</span>{item.label}
        </button>;
      })}
    </div>
    <div className="flex gap-2 items-center">
      <button type="button" className="cc-puzzle-check" disabled={selection.length!==puzzle.items.length} onClick={()=>{if(isCorrectOrder(selection,puzzle.correctOrder)){onSolve();setFeedback('');}else setFeedback('Not quite. Review the evidence, then try a different order.');}}>Check order</button>
      <button type="button" className="cc-puzzle-reset" aria-label="Reset puzzle order" onClick={()=>{setSelection([]);setFeedback('');}}><RotateCcw className="w-4 h-4" /> Reset</button>
    </div>
    {feedback && <p role="status" className="text-xs text-[var(--text-secondary)]">{feedback}</p>}
    <p className="text-xs text-[var(--text-muted)]">Optional investigation. You can continue without solving it.</p>
  </section>;
}
