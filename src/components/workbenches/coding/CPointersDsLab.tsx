import { ArrowRight, Cpu, Layers, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MissionBanner } from '../MissionBanner';

interface TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

function insertBst(root: TreeNode | null, val: number): TreeNode {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) return { ...root, left: insertBst(root.left, val) };
  if (val > root.val) return { ...root, right: insertBst(root.right, val) };
  return root;
}

function traverseInorder(n: TreeNode | null, out: number[] = []): number[] {
  if (!n) return out;
  traverseInorder(n.left, out);
  out.push(n.val);
  traverseInorder(n.right, out);
  return out;
}

function traversePreorder(n: TreeNode | null, out: number[] = []): number[] {
  if (!n) return out;
  out.push(n.val);
  traversePreorder(n.left, out);
  traversePreorder(n.right, out);
  return out;
}

function traversePostorder(n: TreeNode | null, out: number[] = []): number[] {
  if (!n) return out;
  traversePostorder(n.left, out);
  traversePostorder(n.right, out);
  out.push(n.val);
  return out;
}

export function CPointersDsLab() {
  // Pointer & Heap Sandbox
  const [xVal, setXVal] = useState(42);
  const [arrOffset, setArrOffset] = useState(0);
  const [heapBlock, setHeapBlock] = useState<number[] | null>([10, 20, 30, 40]);
  const [freedStatus, setFreedStatus] = useState<'allocated' | 'freed_safely' | 'dangling_uaf'>('allocated');

  // DS&A Sandbox
  const [stack, setStack] = useState<number[]>([15, 30, 45]);
  const [linkedList, setLinkedList] = useState<number[]>([10, 25, 40, 55]);
  const [inputVal, setInputVal] = useState(70);
  const [bstVals, setBstVals] = useState<number[]>([50, 30, 70, 20, 40, 60, 80]);

  const arrValues = [100, 200, 300, 400];
  const baseArrAddr = 0x1000;
  const activePtrAddr = baseArrAddr + arrOffset * 4;

  const bst = useMemo(() => {
    let root: TreeNode | null = null;
    for (const v of bstVals) root = insertBst(root, v);
    return {
      inorder: traverseInorder(root),
      preorder: traversePreorder(root),
      postorder: traversePostorder(root),
    };
  }, [bstVals]);

  const [tab, setTab] = useState<'pointers' | 'dsa'>('pointers');

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'c-ptr',
            title: 'Step Pointer p + 2 (+8 Bytes Ahead)',
            hint: 'Advance the pointer arithmetic offset slider/buttons to index 2.',
            passed: arrOffset === 2,
          },
          {
            id: 'c-uaf',
            title: 'Observe Heap Use-After-Free Risk & Nullify',
            hint: 'Click free() + ptr = NULL cleanly in the Heap lifecycle controls.',
            passed: freedStatus === 'freed_safely',
          },
        ]}
      />
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        {(
          [
            ['pointers', 'Pointers, Arithmetic & Heap Safety'],
            ['dsa', 'DS&A Playground (Stack / Linked List / BST)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-violet-500 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Pointers, Double Pointers & Heap Lifecycle */}
      {tab === 'pointers' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-violet-300">
          <Cpu className="h-4 w-4" />
          C LAB 01 • POINTERS (*p, **q), ARITHMETIC &amp; HEAP (malloc / free)
        </div>
        <h2 className="mt-1 text-xl font-bold text-white">
          See Stack Addresses, Pointer Arithmetic &amp; Use-After-Free Mistakes Live
        </h2>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {/* Variable x */}
          <div className="rounded-xl border border-cyan-500/40 bg-slate-950/80 p-4 font-mono text-xs">
            <div className="text-slate-400">Stack @ 0x7ff0 (&amp;x)</div>
            <div className="mt-1 text-base font-bold text-cyan-300">int x = {xVal};</div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setXVal((v) => v + 10)}
                className="rounded-lg bg-cyan-500 px-2.5 py-1 font-sans text-xs font-bold text-slate-950"
              >
                *p = {xVal + 10}
              </button>
              <button
                type="button"
                onClick={() => setXVal(99)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 font-sans text-xs text-slate-200"
              >
                **q = 99
              </button>
            </div>
          </div>

          {/* Pointer p */}
          <div className="rounded-xl border border-emerald-500/40 bg-slate-950/80 p-4 font-mono text-xs">
            <div className="text-slate-400">Stack @ 0x7fe8 (&amp;p)</div>
            <div className="mt-1 text-base font-bold text-emerald-300">int *p = 0x7ff0;</div>
            <div className="mt-2 text-slate-300">Dereference *p =&gt; {xVal}</div>
          </div>

          {/* Double Pointer q */}
          <div className="rounded-xl border border-violet-500/40 bg-slate-950/80 p-4 font-mono text-xs">
            <div className="text-slate-400">Stack @ 0x7fe0 (&amp;q)</div>
            <div className="mt-1 text-base font-bold text-violet-300">int **q = 0x7fe8;</div>
            <div className="mt-2 text-slate-300">*q = 0x7ff0 | **q = {xVal}</div>
          </div>
        </div>

        {/* Pointer Arithmetic + Heap Simulation */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">
                Pointer Arithmetic: <code className="text-cyan-300">*(ptr + {arrOffset})</code>
              </span>
              <span className="font-mono text-amber-300">
                Addr: 0x{activePtrAddr.toString(16)} (+{arrOffset * 4} bytes)
              </span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {arrValues.map((val, idx) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setArrOffset(idx)}
                  className={`rounded-lg border p-2 font-mono text-xs transition ${
                    arrOffset === idx
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-slate-800 bg-slate-900 text-slate-400'
                  }`}
                >
                  <div className="text-[10px]">0x{(baseArrAddr + idx * 4).toString(16)}</div>
                  <div className="font-bold text-emerald-300">arr[{idx}] = {val}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Heap Lifecycle (calloc / free)</span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                  freedStatus === 'allocated'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : freedStatus === 'freed_safely'
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {freedStatus === 'allocated'
                  ? 'HEAP ALLOCATED'
                  : freedStatus === 'freed_safely'
                  ? 'FREED & ptr = NULL'
                  : 'DANGLING POINTER (UAF RISK!)'}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setHeapBlock([10, 20, 30, 40]);
                  setFreedStatus('allocated');
                }}
                className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-slate-950"
              >
                calloc(4, sizeof(int))
              </button>
              <button
                type="button"
                onClick={() => {
                  setHeapBlock(null);
                  setFreedStatus('dangling_uaf');
                }}
                className="rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200"
              >
                free(h) ONLY
              </button>
              <button
                type="button"
                onClick={() => {
                  setHeapBlock(null);
                  setFreedStatus('freed_safely');
                }}
                className="rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200"
              >
                free(h); h = NULL;
              </button>
            </div>
            <div className="mt-2 font-mono text-xs text-slate-300">
              {heapBlock
                ? `Heap @ 0x55a010: [${heapBlock.join(', ')}]`
                : freedStatus === 'dangling_uaf'
                ? 'h still points to freed 0x55a010! Dereferencing *h triggers Undefined Behavior / Use-After-Free.'
                : 'h == NULL (safe against accidental reuse or double-free).'}
            </div>
          </div>
        </div>
        </div>
      )}

      {/* DS&A Visualizer: Stack, Linked List, BST */}
      {tab === 'dsa' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Layers className="h-4 w-4 text-cyan-400" />
            Data Structures Playground (Phase 12)
          </div>
          <div className="flex items-center gap-2 text-xs">
            <input
              type="number"
              value={inputVal}
              onChange={(e) => setInputVal(Number(e.target.value) || 0)}
              className="w-20 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 font-mono text-white"
            />
            <span className="text-slate-400">Next value to push/insert</span>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {/* LIFO Stack */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-cyan-300">STACK (LIFO)</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setStack((s) => [...s, inputVal])}
                  className="rounded bg-cyan-500 px-2 py-0.5 font-bold text-slate-950"
                >
                  Push
                </button>
                <button
                  type="button"
                  onClick={() => setStack((s) => s.slice(0, -1))}
                  className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200"
                >
                  Pop
                </button>
              </div>
            </div>
            <div className="mt-3 flex flex-col-reverse gap-1">
              {stack.map((v, i) => (
                <div
                  key={i}
                  className={`rounded border px-3 py-1 font-mono ${
                    i === stack.length - 1
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  [{i}] {v} {i === stack.length - 1 ? '<-- TOP' : ''}
                </div>
              ))}
            </div>
          </div>

          {/* Linked List */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-emerald-300">LINKED LIST</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setLinkedList((l) => [...l, inputVal])}
                  className="inline-flex items-center gap-0.5 rounded bg-emerald-500 px-2 py-0.5 font-bold text-slate-950"
                >
                  <Plus className="h-3 w-3" /> Tail
                </button>
                <button
                  type="button"
                  onClick={() => setLinkedList((l) => l.slice(1))}
                  className="inline-flex items-center gap-0.5 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-200"
                >
                  <Trash2 className="h-3 w-3" /> Head
                </button>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono">
              {linkedList.map((v, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-emerald-200">
                    {v}
                  </span>
                  <ArrowRight className="h-3 w-3 text-slate-500" />
                </div>
              ))}
              <span className="text-slate-500">NULL</span>
            </div>
          </div>

          {/* BST Traversals */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-amber-300">BST TRAVERSALS</span>
              <button
                type="button"
                onClick={() =>
                  setBstVals((prev) => (prev.includes(inputVal) ? prev : [...prev, inputVal]))
                }
                className="rounded bg-amber-500 px-2 py-0.5 font-bold text-slate-950"
              >
                Insert {inputVal}
              </button>
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              Nodes: [{bstVals.join(', ')}]
            </div>
            <div className="rounded bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-emerald-300">
              Inorder (Sorted): {bst.inorder.join(' -> ')}
            </div>
            <div className="rounded bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-cyan-300">
              Preorder: {bst.preorder.join(' -> ')}
            </div>
            <div className="rounded bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-violet-300">
              Postorder: {bst.postorder.join(' -> ')}
            </div>
          </div>
        </div>
        </div>
      )}
    </div>
  );
}
