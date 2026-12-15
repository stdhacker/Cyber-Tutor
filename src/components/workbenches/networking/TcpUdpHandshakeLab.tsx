import { ArrowLeftRight, Play, RotateCcw, Scissors } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MissionBanner } from '../MissionBanner';

type Mode = 'handshake' | 'syn_scan' | 'teardown';

export function TcpUdpHandshakeLab() {
  const [clientIsn, setClientIsn] = useState(1000);
  const [serverIsn, setServerIsn] = useState(5000);
  const [payloadBytes, setPayloadBytes] = useState(120);
  const [mode, setMode] = useState<Mode>('handshake');
  const [stepIdx, setStepIdx] = useState(3);

  // Fragmentation Calculator
  const [ipPacketBytes, setIpPacketBytes] = useState(3400);
  const [mtu, setMtu] = useState(1500);

  // Bandwidth-Delay Product
  const [bandwidthMbps, setBandwidthMbps] = useState(100);
  const [rttMs, setRttMs] = useState(40);

  const flowSteps = useMemo(() => {
    if (mode === 'syn_scan') {
      return [
        {
          dir: 'C -> S',
          flags: 'SYN',
          seq: clientIsn,
          ack: 0,
          clientState: 'SYN_SENT',
          serverState: 'SYN_RECEIVED',
          note: 'Attacker (nmap -sS) probes port 443 with SYN.',
        },
        {
          dir: 'S -> C',
          flags: 'SYN, ACK',
          seq: serverIsn,
          ack: clientIsn + 1,
          clientState: 'SYN_SENT',
          serverState: 'SYN_RECEIVED',
          note: 'Server responds SYN-ACK confirming port 443 is OPEN.',
        },
        {
          dir: 'C -> S',
          flags: 'RST',
          seq: clientIsn + 1,
          ack: 0,
          clientState: 'CLOSED',
          serverState: 'CLOSED',
          note: 'Half-open scan! Attacker kernel sends RST instead of ACK — often skips application logs.',
        },
      ];
    }
    if (mode === 'teardown') {
      return [
        {
          dir: 'C -> S',
          flags: 'FIN, ACK',
          seq: clientIsn + 1 + payloadBytes,
          ack: serverIsn + 1,
          clientState: 'FIN_WAIT_1',
          serverState: 'CLOSE_WAIT',
          note: 'Client closes its half of the TCP stream (FIN consumes 1 seq).',
        },
        {
          dir: 'S -> C',
          flags: 'ACK',
          seq: serverIsn + 1,
          ack: clientIsn + 2 + payloadBytes,
          clientState: 'FIN_WAIT_2',
          serverState: 'CLOSE_WAIT',
          note: 'Server acknowledges Client FIN.',
        },
        {
          dir: 'S -> C',
          flags: 'FIN, ACK',
          seq: serverIsn + 1,
          ack: clientIsn + 2 + payloadBytes,
          clientState: 'FIN_WAIT_2',
          serverState: 'LAST_ACK',
          note: 'Server finishes sending and sends its own FIN.',
        },
        {
          dir: 'C -> S',
          flags: 'ACK',
          seq: clientIsn + 2 + payloadBytes,
          ack: serverIsn + 2,
          clientState: 'TIME_WAIT',
          serverState: 'CLOSED',
          note: 'Client holds TIME_WAIT (2*MSL) so stray delayed packets do not corrupt new sockets.',
        },
      ];
    }
    return [
      {
        dir: 'C -> S',
        flags: 'SYN',
        seq: clientIsn,
        ack: 0,
        clientState: 'SYN_SENT',
        serverState: 'LISTEN',
        note: 'Client picks ISN and requests connection.',
      },
      {
        dir: 'S -> C',
        flags: 'SYN, ACK',
        seq: serverIsn,
        ack: clientIsn + 1,
        clientState: 'SYN_SENT',
        serverState: 'SYN_RECEIVED',
        note: 'Server picks its own ISN and acknowledges Client ISN + 1.',
      },
      {
        dir: 'C -> S',
        flags: 'ACK',
        seq: clientIsn + 1,
        ack: serverIsn + 1,
        clientState: 'ESTABLISHED',
        serverState: 'ESTABLISHED',
        note: '3-Way Handshake complete! Both sides hold ESTABLISHED state.',
      },
      {
        dir: 'C -> S',
        flags: 'PSH, ACK',
        seq: clientIsn + 1,
        ack: serverIsn + 1,
        clientState: 'ESTABLISHED',
        serverState: 'ESTABLISHED',
        note: `Client sends ${payloadBytes} bytes of HTTP/TLS payload -> next expected Ack = ${clientIsn + 1 + payloadBytes}.`,
      },
      {
        dir: 'S -> C',
        flags: 'ACK',
        seq: serverIsn + 1,
        ack: clientIsn + 1 + payloadBytes,
        clientState: 'ESTABLISHED',
        serverState: 'ESTABLISHED',
        note: 'Server acknowledges all received payload bytes cumulatively.',
      },
    ];
  }, [clientIsn, serverIsn, payloadBytes, mode]);

  const visibleSteps = flowSteps.slice(0, Math.min(stepIdx + 1, flowSteps.length));

  // IP Fragmentation math (20-byte IP header assumed)
  const fragments = useMemo(() => {
    const ipHeader = 20;
    const totalPayload = Math.max(20, ipPacketBytes - ipHeader);
    const maxDataPerFrag = Math.max(8, Math.floor((mtu - ipHeader) / 8) * 8);
    const out: { idx: number; bytes: number; offset: number; mf: number }[] = [];
    let sent = 0;
    let i = 1;
    while (sent < totalPayload && i <= 16) {
      const remaining = totalPayload - sent;
      const chunk = remaining > maxDataPerFrag ? maxDataPerFrag : remaining;
      out.push({
        idx: i++,
        bytes: chunk,
        offset: sent / 8,
        mf: sent + chunk < totalPayload ? 1 : 0,
      });
      sent += chunk;
    }
    return { totalPayload, maxDataPerFrag, out };
  }, [ipPacketBytes, mtu]);

  const [tab, setTab] = useState<'handshake' | 'frag' | 'bdp'>('handshake');
  const bdpBytes = Math.round(((bandwidthMbps * 1_000_000) / 8) * (rttMs / 1000));

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-10">
      <MissionBanner
        missions={[
          {
            id: 'tcp-syn',
            title: 'Simulate Nmap Half-Open SYN Scan',
            hint: 'Select "Nmap SYN Scan (-sS)" mode and step through the RST teardown.',
            passed: mode === 'syn_scan',
          },
          {
            id: 'tcp-frag',
            title: 'Inspect Tunnel MTU Fragmentation',
            hint: 'In MTU Fragmentation tab, reduce Path MTU below 1400 (e.g. 1200).',
            passed: mtu < 1400,
          },
        ]}
      />
      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-800 bg-slate-900/75 p-2">
        {(
          [
            ['handshake', 'TCP Handshake & SYN Scan'],
            ['frag', 'MTU Fragmentation & Offset'],
            ['bdp', 'Bandwidth-Delay Product'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              tab === id
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TCP Handshake & Sequence Simulator */}
      {tab === 'handshake' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-cyan-300">
              <ArrowLeftRight className="h-4 w-4" />
              NET LAB 03 • TCP SEQUENCE NUMBERS, STATE MACHINE &amp; SYN SCAN
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Interactive TCP 3-Way Handshake, Data Transfer &amp; Half-Open Scan
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ['handshake', 'Normal + Data'],
                ['syn_scan', 'Nmap -sS SYN Scan'],
                ['teardown', '4-Step FIN Close'],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setStepIdx(0);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  mode === m
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <span className="text-slate-400">Client ISN (Initial Seq)</span>
            <input
              type="number"
              value={clientIsn}
              onChange={(e) => setClientIsn(Number(e.target.value) || 0)}
              className="mt-1 w-full bg-transparent font-mono text-sm font-bold text-cyan-300 outline-none"
            />
          </label>
          <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <span className="text-slate-400">Server ISN (Initial Seq)</span>
            <input
              type="number"
              value={serverIsn}
              onChange={(e) => setServerIsn(Number(e.target.value) || 0)}
              className="mt-1 w-full bg-transparent font-mono text-sm font-bold text-emerald-300 outline-none"
            />
          </label>
          <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <span className="text-slate-400">Payload Bytes (PSH,ACK)</span>
            <input
              type="number"
              value={payloadBytes}
              onChange={(e) => setPayloadBytes(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full bg-transparent font-mono text-sm font-bold text-amber-300 outline-none"
            />
          </label>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(flowSteps.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
            >
              <Play className="h-3.5 w-3.5" />
              Next Packet Step ({Math.min(stepIdx + 1, flowSteps.length)}/{flowSteps.length})
            </button>
            <button
              type="button"
              onClick={() => setStepIdx(flowSteps.length - 1)}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Show All
            </button>
          </div>
          <button
            type="button"
            onClick={() => setStepIdx(0)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-400 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        {/* Ladder Diagram Table */}
        <div className="mt-4 space-y-2">
          {visibleSteps.map((st, idx) => (
            <div
              key={idx + st.flags}
              className="grid items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3 text-xs md:grid-cols-12"
            >
              <div className="font-mono font-bold text-cyan-300 md:col-span-2">{st.dir}</div>
              <div className="md:col-span-2">
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                    st.flags.includes('RST')
                      ? 'bg-rose-500/20 text-rose-300'
                      : st.flags.includes('FIN')
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  [{st.flags}]
                </span>
              </div>
              <div className="font-mono text-slate-200 md:col-span-3">
                Seq={st.seq} | Ack={st.ack}
              </div>
              <div className="font-mono text-[11px] text-violet-300 md:col-span-2">
                {st.clientState} / {st.serverState}
              </div>
              <div className="text-slate-400 md:col-span-3">{st.note}</div>
            </div>
          ))}
        </div>
        </div>
      )}

      {/* Fragmentation */}
      {tab === 'frag' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Scissors className="h-4 w-4 text-amber-400" />
            IPv4 Fragmentation &amp; 8-Byte Offset Calculator
          </div>
          <p className="mt-1 text-xs text-slate-400">
            IP payload per fragment must be a multiple of 8 bytes. Offset = start byte / 8.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs">
              <span className="text-slate-400">Total IP Packet (Bytes)</span>
              <input
                type="number"
                value={ipPacketBytes}
                onChange={(e) => setIpPacketBytes(Math.max(40, Number(e.target.value) || 40))}
                className="mt-1 w-full bg-transparent font-mono font-bold text-white outline-none"
              />
            </label>
            <label className="rounded-xl border border-slate-800 bg-slate-950 p-2.5 text-xs">
              <span className="text-slate-400">Path MTU (Bytes)</span>
              <input
                type="number"
                value={mtu}
                onChange={(e) => setMtu(Math.max(68, Number(e.target.value) || 68))}
                className="mt-1 w-full bg-transparent font-mono font-bold text-cyan-300 outline-none"
              />
            </label>
          </div>

          <div className="mt-3 text-xs font-mono text-slate-300">
            Payload = {fragments.totalPayload}B | Max Aligned Data/Frag = {fragments.maxDataPerFrag}B | MSS = {mtu - 40}B
          </div>

          <div className="mt-3 space-y-1.5">
            {fragments.out.map((f) => (
              <div
                key={f.idx}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-1.5 font-mono text-xs"
              >
                <span className="text-cyan-300">Frag #{f.idx}</span>
                <span className="text-slate-200">Data: {f.bytes}B (+20B IP = {f.bytes + 20}B)</span>
                <span className="text-amber-300">Offset: {f.offset}</span>
                <span className={f.mf ? 'text-emerald-300' : 'text-slate-400'}>
                  MF={f.mf}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'bdp' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="text-sm font-bold text-white">Bandwidth-Delay Product (Window Sizing)</div>
          <p className="mt-1 text-xs text-slate-400">
            Minimum TCP Window needed to keep a link 100% full before an ACK returns.
          </p>

          <div className="mt-4 space-y-3">
            <label className="block rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <span className="text-slate-400">Bandwidth (Mbps)</span>
              <input
                type="number"
                value={bandwidthMbps}
                onChange={(e) => setBandwidthMbps(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full bg-transparent font-mono text-sm font-bold text-cyan-300 outline-none"
              />
            </label>
            <label className="block rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
              <span className="text-slate-400">Round-Trip Time RTT (ms)</span>
              <input
                type="number"
                value={rttMs}
                onChange={(e) => setRttMs(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full bg-transparent font-mono text-sm font-bold text-emerald-300 outline-none"
              />
            </label>
          </div>

          <div className="mt-4 rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-4 font-mono text-xs">
            <div className="text-slate-300">BDP = (Mbps * 10^6 / 8) * (RTT / 1000)</div>
            <div className="mt-1 text-lg font-bold text-white">
              {bdpBytes.toLocaleString()} Bytes ({Math.round(bdpBytes / 1024)} KB)
            </div>
            <div className="mt-1 text-[11px] text-amber-300">
              {bdpBytes > 65535
                ? 'Exceeds 64KB base TCP header -> TCP Window Scaling (RFC 7323) required!'
                : 'Fits inside standard 64KB TCP Window.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
