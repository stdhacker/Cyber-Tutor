import type { TopicWidgetConfig } from '../../../types/learning';

export const VOL1_WIDGETS: Record<string, TopicWidgetConfig> = {
  // Ch 1
  'v1-c1-planes': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'ctrl',
    dstNodeId: 'fwd',
    nodes: [
      { id: 'mgmt', label: 'Mgmt SSH/API', sublabel: 'Port 22 / Out-of-Band', x: 110, y: 120, role: 'pc' },
      { id: 'ctrl', label: 'Control Plane', sublabel: 'OSPF / BGP / ARP CPU', x: 320, y: 65, role: 'router' },
      { id: 'fwd', label: 'Data Plane ASIC', sublabel: 'Line-rate Forwarding', x: 320, y: 180, role: 'switch' },
      { id: 'wan', label: 'ISP / Peer Link', sublabel: 'Next-Hop Egress', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'm1', from: 'mgmt', to: 'ctrl', cost: 1, label: 'Admin Config' },
      { id: 'c1', from: 'ctrl', to: 'fwd', cost: 1, label: 'Programs RIB -> FIB' },
      { id: 'd1', from: 'fwd', to: 'wan', cost: 1, label: 'Wire-Speed Traffic' },
    ],
    faultPresets: [
      {
        id: 'ctrl-flood',
        label: 'Control Plane CPU Overloaded',
        brokenEdgeIds: ['c1'],
        insight: 'If an attacker floods OSPF/ARP packets at Control Plane CPU, routing updates freeze even while existing Data Plane FIB flows continue briefly.',
        blockedOrDropped: true,
      },
      {
        id: 'mgmt-exposed',
        label: 'Unisolated Mgmt Plane Risk',
        brokenEdgeIds: ['m1'],
        insight: 'Always isolate Management Plane (SSH/HTTPS/SNMP) to an OOB VLAN so WAN attackers cannot reach router admin control.',
        blockedOrDropped: true,
      },
    ],
  },
  'v1-c1-models': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Client-Server Model',
    rightTitle: 'Peer-to-Peer (P2P)',
    attackToggleLabel: 'Compare Scale & Policy Enforcement',
    normalExplanation: 'Client-Server uses a dedicated authoritative server — easy centralized authentication, backups & monitoring, though server availability is high-value.',
    attackExplanation: 'P2P lets every host act as client + server with zero central control — cheap ad-hoc sharing, but hard to audit, patch, or block botnet C2.',
    defaultLeftGauges: [
      { label: 'Central Policy Control', normalPct: 95, attackPct: 18, limitNote: 'High under Client-Server vs weak in P2P' },
      { label: 'Resilience Without Central Box', normalPct: 30, attackPct: 88, limitNote: 'P2P survives single node offline' },
    ],
  },
  'v1-c1-nat-edge': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Laptop (LAN)', role: 'Origin Endpoint', srcMac: 'AA:11:22', dstMac: 'GG:88:99', srcIp: '192.168.1.42', dstIp: '93.184.216.34', ttl: 64, changedFields: [], note: 'Private RFC 1918 IP sends frame to Home Router MAC.' },
      { hop: 'Edge Router NAT', role: 'LAN -> WAN Boundary', srcMac: 'R1:WA:N1', dstMac: 'ISP:99:11', srcIp: '203.0.113.45', dstIp: '93.184.216.34', ttl: 63, changedFields: ['srcMac', 'dstMac', 'srcIp', 'ttl'], note: 'NAT swaps Private 192.168.1.42 -> Public 203.0.113.45 and decrements TTL.' },
      { hop: 'Public Web Server', role: 'Destination', srcMac: 'ISP:AA:10', dstMac: 'SRV:00:FF', srcIp: '203.0.113.45', dstIp: '93.184.216.34', ttl: 54, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'Target server sees ONLY the ISP Public IP, never 192.168.1.42!' },
    ],
  },
  'v1-c1-topologies': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'pc1',
    dstNodeId: 'r1',
    nodes: [
      { id: 'pc1', label: 'PC-1', sublabel: '192.168.1.10', x: 95, y: 65, role: 'pc' },
      { id: 'pc2', label: 'PC-2', sublabel: '192.168.1.11', x: 95, y: 175, role: 'pc' },
      { id: 'sw', label: 'Star Switch', sublabel: 'Access L2', x: 290, y: 120, role: 'switch' },
      { id: 'r2', label: 'Core R2', sublabel: 'Mesh Backup', x: 470, y: 175, role: 'router' },
      { id: 'r1', label: 'Core R1', sublabel: 'Mesh Primary', x: 520, y: 65, role: 'router' },
    ],
    edges: [
      { id: 'e1', from: 'pc1', to: 'sw', cost: 1, label: 'Star Drop 1' },
      { id: 'e2', from: 'pc2', to: 'sw', cost: 1, label: 'Star Drop 2' },
      { id: 'u1', from: 'sw', to: 'r1', cost: 2, label: 'Primary Uplink' },
      { id: 'u2', from: 'sw', to: 'r2', cost: 3, label: 'Backup Mesh' },
      { id: 'm1', from: 'r2', to: 'r1', cost: 2, label: 'Core Crosslink' },
    ],
    faultPresets: [
      { id: 'cut-drop', label: 'Fault: Cut PC-1 Star Cable', brokenEdgeIds: ['e1'], insight: 'In Star topology, cutting PC-1 drop isolates ONLY PC-1 — PC-2 and core continue working.', blockedOrDropped: true },
      { id: 'cut-sw', label: 'Fault: Central Switch Dies (SPOF)', brokenEdgeIds: ['e1', 'e2'], insight: 'Single Star Switch failure takes down EVERY connected desk (Single Point of Failure).', blockedOrDropped: true },
      { id: 'mesh-reroute', label: 'Mesh Primary Uplink Cut', brokenEdgeIds: ['u1'], insight: 'Mesh redundancy reroutes Sw -> Core R2 -> Core R1 automatically with zero downtime!' },
    ],
    predictGate: {
      id: 'v1-topo-gate',
      prompt: 'If a single wire is cut in a legacy Bus topology vs a modern Star Switch LAN, what is the blast radius?',
      options: [
        'Bus kills only 1 PC; Star kills the floor',
        'Bus collapses the entire shared wire segment; Star drops ONLY that single host!',
        'Both auto-reroute automatically',
        'Only printers lose access',
      ],
      correctIndex: 1,
      why: 'Bus shares one physical coax segment (termination/cut kills everyone); Star isolates each desk link to a dedicated switch port.',
      conceptTag: 'topology-blast-radius',
    },
  },

  // Ch 2
  'v1-c2-duplex': {
    primitive: 'slider-gauge',
    mode: 'duplex-collision',
    sliderLabel: 'Simulated Hub / Mismatch Load',
    min: 0,
    max: 100,
    step: 10,
    defaultVal: 10,
    unit: '% collision',
    presets: [
      { label: 'Full-Duplex Switch (0%)', value: 0, note: 'Dedicated TX+RX pairs' },
      { label: 'Duplex Mismatch (60%)', value: 60, note: 'Late collisions' },
      { label: 'Half-Duplex Hub Storm (95%)', value: 95, note: 'Severe retransmits' },
    ],
    bands: [
      { maxVal: 15, tone: 'good', summary: 'Full-Duplex (Dedicated TX + RX pairs): Zero collisions, simultaneous bidirectional wire speed.', metrics: [{ label: 'Collision Rate', value: '0%' }, { label: 'Effective Bandwidth', value: '100% + 100%' }] },
      { maxVal: 70, tone: 'warn', summary: 'Duplex Mismatch (1 side Half, 1 side Full): Late collisions destroy speed cleanly — fix with auto-negotiation on both sides!', metrics: [{ label: 'Collision Signature', value: 'Late Collisions / FCS Errors' }, { label: 'Throughput Drop', value: '-65%+' }] },
      { maxVal: 100, tone: 'bad', summary: 'Saturated Half-Duplex Hub: Shared collision wire stalls every host under CSMA/CD backoff.', metrics: [{ label: 'Collision Domain', value: '1 Giant Shared Wire' }, { label: 'Fix', value: 'Replace Hub with Full-Duplex Switch' }] },
    ],
  },
  'v1-c2-cast': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'src',
    dstNodeId: 'remote',
    nodes: [
      { id: 'src', label: 'Sender PC', sublabel: '192.168.1.10', x: 100, y: 120, role: 'pc' },
      { id: 'lan2', label: 'LAN Neighbor', sublabel: '192.168.1.25', x: 260, y: 195, role: 'pc' },
      { id: 'rtr', label: 'Gateway Router', sublabel: 'Blocks Broadcast!', x: 320, y: 90, role: 'router' },
      { id: 'remote', label: 'Anycast / Server', sublabel: '8.8.8.8 / Target', x: 540, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'b1', from: 'src', to: 'lan2', cost: 1, label: 'LAN Segment' },
      { id: 'u1', from: 'src', to: 'rtr', cost: 1, label: 'Gateway Hop' },
      { id: 'u2', from: 'rtr', to: 'remote', cost: 1, label: 'Cross-Router WAN' },
    ],
    faultPresets: [
      { id: 'bcast', label: 'Send Broadcast (255.255.255.255)', brokenEdgeIds: ['u2'], insight: 'Broadcast reaches EVERY LAN neighbor (PC + Gateway interface), then STOPS DEAD at Router — routers block broadcast storms!', blockedOrDropped: true },
      { id: 'anycast', label: 'Anycast (1.1.1.1 / 8.8.8.8)', brokenEdgeIds: ['b1'], insight: 'Anycast routes Unicast traffic directly to the nearest topological BGP server sharing that IP.' },
    ],
  },
  'v1-c2-perf': {
    primitive: 'slider-gauge',
    mode: 'perf-budget',
    sliderLabel: 'Packet Loss / Queue Jitter',
    min: 0,
    max: 5,
    step: 0.5,
    defaultVal: 0.5,
    unit: '% loss',
    presets: [
      { label: 'Clean Fiber (0%)', value: 0, note: 'Goodput ~94%' },
      { label: 'Mild Wi-Fi Loss (1%)', value: 1, note: 'TCP slows sharply' },
      { label: 'Congested Link (4%)', value: 4, note: 'VoIP & TCP collapse' },
    ],
    bands: [
      { maxVal: 0.5, tone: 'good', summary: 'Clean 100 Mbps Bandwidth -> ~94 Mbps Throughput -> ~90 Mbps Goodput (after Ethernet/IP/TCP headers).', metrics: [{ label: 'Voice/Call Jitter Target', value: '< 30 ms' }, { label: 'Useful App Goodput', value: '~90% of Link' }] },
      { maxVal: 2, tone: 'warn', summary: '1–2% Packet Loss causes TCP congestion control to slash cwnd repeatedly, shrinking Goodput to < 45%!', metrics: [{ label: 'Useful Goodput', value: 'Drops 50%+' }, { label: 'Latency Cause', value: 'Serialization + Propagation + Queue + Process' }] },
      { maxVal: 5, tone: 'bad', summary: 'Severe Queue Tail-Drop & High Jitter: Real-time audio breaks completely and retransmissions dominate the wire.', metrics: [{ label: 'VoIP Quality', value: 'Unusable Choppy' }, { label: 'TCP Goodput', value: 'Severely Throttled' }] },
    ],
  },

  // Ch 3
  'v1-c3-osi': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'l7', name: 'L7 Application', bitsOrBytes: 'Layer 7', value: 'HTTP/DNS/SSH', role: 'User-facing network protocols (browsers, REST APIs, mail clients).' },
      { id: 'l6', name: 'L6 Presentation', bitsOrBytes: 'Layer 6', value: 'TLS / UTF-8 / Gzip', role: 'Data format translation, encryption, compression before wire.' },
      { id: 'l5', name: 'L5 Session', bitsOrBytes: 'Layer 5', value: 'Dialog / Auth Tokens', role: 'Starts, pauses, and tears down logical app conversations.' },
      { id: 'l4', name: 'L4 Transport', bitsOrBytes: 'Layer 4 (Segment)', value: 'TCP / UDP + Ports', role: 'Port multiplexing, reliability (TCP ACKs) or low-overhead speed (UDP).' },
      { id: 'l3', name: 'L3 Network', bitsOrBytes: 'Layer 3 (Packet)', value: 'IP + Routers', role: 'Logical addressing (IPv4/IPv6) & routing across remote networks.' },
      { id: 'l2', name: 'L2 Data Link', bitsOrBytes: 'Layer 2 (Frame)', value: 'Ethernet MAC + Switch', role: 'Node-to-node local link delivery, 802.1Q VLANs, and FCS error detection.' },
      { id: 'l1', name: 'L1 Physical', bitsOrBytes: 'Layer 1 (Bits)', value: 'Cat6 / Fiber / RF', role: 'Raw electrical voltage, optical laser pulses, or radio waves.' },
    ],
  },
  'v1-c3-mux': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'mux-tabs',
        label: '3 Concurrent Apps on 1 Host IP',
        query: 'Host 192.168.1.42 receives 3 packets -> Kernel Demux Lookup',
        insight: 'Same IPv4 address handles HTTPS, SSH, and DNS simultaneously because each socket holds a unique Destination Port + Protocol 5-tuple!',
        columns: ['Proto', 'Local Port', 'Remote Socket', 'Delivered To'],
        rows: [
          { cells: ['TCP', '51402', '93.184.216.34:443', 'Browser Tab #1'], status: 'hit' },
          { cells: ['TCP', '51409', '10.10.2.5:22', 'SSH Admin Terminal'], status: 'hit' },
          { cells: ['UDP', '59812', '1.1.1.1:53', 'OS DNS Stub Resolver'], status: 'hit' },
        ],
      },
      {
        id: 'mux-unknown',
        label: 'Packet on Closed Port :9999',
        query: 'Inbound SYN -> 192.168.1.42:9999 (No Listener)',
        insight: 'Kernel checks active listening sockets — finds no app on :9999 -> immediately sends TCP RST back!',
        columns: ['Proto', 'Target Port', 'Listening App?', 'Kernel Action'],
        rows: [{ cells: ['TCP', '9999', 'NONE', 'Send RST (Port Closed)'], status: 'warn' }],
      },
    ],
  },

  // Ch 4
  'v1-c4-copper': {
    primitive: 'slider-gauge',
    mode: 'duplex-collision',
    sliderLabel: 'UTP Run Distance',
    min: 10,
    max: 150,
    step: 10,
    defaultVal: 50,
    unit: 'm',
    presets: [{ label: 'Short Patch (5m -> 10m)', value: 10, note: '10G Clean' }, { label: 'Max IEEE Spec (100m)', value: 100, note: 'PoE + 1/10G limit' }, { label: 'Over-Length Fail (140m)', value: 140, note: 'CRC drops' }],
    bands: [
      { maxVal: 100, tone: 'good', summary: 'Within 100m Copper UTP spec (90m solid + 10m patch): Twisted pairs cancel EMI crosstalk cleanly and support 802.3af/at/bt PoE.', metrics: [{ label: 'T568A/B Pairs', value: '4 Pairs (Pins 1-2, 3-6, 4-5, 7-8)' }, { label: 'Max PoE++ Budget', value: 'Up to 90W safely' }] },
      { maxVal: 150, tone: 'bad', summary: 'Past 100m Copper Limit: Electrical signal attenuation + crosstalk cause late collisions & FCS CRC frame drops -> switch to Fiber!', metrics: [{ label: 'Symptom', value: 'High FCS/CRC Counters' }, { label: 'Fix', value: 'Install SMF/MMF Fiber or Mid-Span Switch' }] },
    ],
  },
  'v1-c4-fiber': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Multi-Mode Fiber (MMF - Aqua)',
    rightTitle: 'Single-Mode Fiber (SMF - Yellow)',
    attackToggleLabel: 'Compare 100m Building vs 40km ISP Core',
    normalExplanation: 'MMF uses wider 50um core + cheaper LED/VCSEL optics -> great inside data center racks (<300–550m), limited by modal dispersion.',
    attackExplanation: 'SMF uses tiny 9um core + Laser optics -> virtually zero modal dispersion carrying 10G/100G cleanly over 10–80+ kilometers!',
    defaultLeftGauges: [
      { label: 'Max Span Distance Capacity', normalPct: 20, attackPct: 98, limitNote: 'MMF (~500m) vs SMF (40km+)' },
      { label: 'EMI Electrical Interference Immunity', normalPct: 100, attackPct: 100, limitNote: 'Both light pulses are 100% immune to EMI!' },
    ],
  },

  // Ch 5
  'v1-c5-mod': {
    primitive: 'slider-gauge',
    mode: 'perf-budget',
    sliderLabel: 'Constellation Complexity (QAM Order)',
    min: 1,
    max: 10,
    step: 1,
    defaultVal: 4,
    unit: ' bits/sym',
    presets: [{ label: 'BPSK (1b)', value: 1, note: 'Noise tolerant' }, { label: '16-QAM (4b)', value: 4, note: 'Balanced' }, { label: '1024-QAM (10b)', value: 10, note: 'Needs ultra-clean SNR' }],
    bands: [
      { maxVal: 2, tone: 'good', summary: 'Low-Order Modulation (NRZ / Manchester / BPSK): Only 1–2 bits per symbol — survives noisy long-range RF.', metrics: [{ label: 'Resilience', value: 'Very High' }, { label: 'Bits per Symbol', value: '1–2' }] },
      { maxVal: 6, tone: 'warn', summary: 'Mid QAM (16/64-QAM): Balances strong data rate with moderate SNR.', metrics: [{ label: 'Noise Sensitivity', value: 'Moderate' }, { label: 'Use', value: 'Wi-Fi 5/6 normal range' }] },
      { maxVal: 10, tone: 'bad', summary: 'Dense 256/1024-QAM: Packs 8–10 bits/symbol cleanly ONLY right next to the Wi-Fi AP; tiny noise drops MCS immediately.', metrics: [{ label: 'Noise Tolerance', value: 'Fragile — needs >35 dB SNR' }, { label: 'Effect', value: 'Rate-adapts down rapidly with distance' }] },
    ],
  },
  'v1-c5-mux': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'fdm', name: 'FDM (Frequency)', bitsOrBytes: 'Analog / RF', value: 'Separate Channels', role: 'Splits carrier spectrum into parallel frequency bands (FM radio, Wi-Fi channels).' },
      { id: 'tdm', name: 'TDM (Time Slots)', bitsOrBytes: 'Digital / TDM', value: 'Slice 1, 2, 3...', role: 'Each sender gets fixed repeating time micro-slots on the whole channel.' },
      { id: 'wdm', name: 'WDM / DWDM (Light)', bitsOrBytes: 'Fiber Optic', value: 'Multiple Laser Colors', role: 'Sends 80+ independent infrared wavelengths down a single glass strand!' },
    ],
  },
  'v1-c5-snr': {
    primitive: 'slider-gauge',
    mode: 'perf-budget',
    sliderLabel: 'Signal-to-Noise Ratio (SNR)',
    min: 5,
    max: 45,
    step: 5,
    defaultVal: 25,
    unit: ' dB',
    presets: [{ label: 'Dead Noise Floor (5 dB)', value: 5, note: 'Dropped frames' }, { label: 'Usable Wi-Fi (25 dB)', value: 25, note: 'Clean connection' }, { label: 'Clean Lab (40 dB)', value: 40, note: 'Max Shannon rate' }],
    bands: [
      { maxVal: 14, tone: 'bad', summary: 'CRITICAL LOW SNR (<15 dB): Noise hides signal — Shannon limit throttles link to constant retries & disconnects.', metrics: [{ label: 'Channel Health', value: 'Unusable' }, { label: 'Fix', value: 'Eliminate interference / move AP closer' }] },
      { maxVal: 29, tone: 'warn', summary: 'Moderate SNR (15–29 dB): Reliable connectivity at moderate Mbps.', metrics: [{ label: 'Voice/Data Margin', value: 'Adequate (20+ dB target)' }] },
      { maxVal: 45, tone: 'good', summary: 'Excellent SNR (30+ dB): High channel capacity unlocked cleanly.', metrics: [{ label: 'Channel Capacity', value: 'Peak Shannon Throughput' }] },
    ],
  },

  // Ch 6
  'v1-c6-frame': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'pre', name: 'Preamble + SFD', bitsOrBytes: '8 Bytes', value: '101010...11', role: 'Synchronizes receiver clock before frame begins (stripped by NIC before Wireshark!).', securityNote: 'Wireshark usually hides Preamble and FCS unless configured for raw PHY capture.' },
      { id: 'dmac', name: 'Destination MAC', bitsOrBytes: '6 Bytes', value: 'FF:FF:FF:FF:FF:FF / Gw', role: 'Next-hop L2 link address on THIS segment.', mutatesPerHop: true },
      { id: 'smac', name: 'Source MAC', bitsOrBytes: '6 Bytes', value: 'AA:BB:CC:11:22:33', role: 'Sender NIC MAC (or last router outgoing interface MAC).', mutatesPerHop: true },
      { id: 'etype', name: 'EtherType', bitsOrBytes: '2 Bytes', value: '0x0800 (IPv4)', role: 'Tells L2 which L3 protocol sits inside: 0x0800 IPv4, 0x0806 ARP, 0x86DD IPv6, 0x8100 802.1Q.' },
      { id: 'data', name: 'Payload (MTU)', bitsOrBytes: '46–1500 Bytes', value: 'IP + TCP + Data', role: 'Carries L3 Packet; zero-padded to minimum 46 bytes if tiny.' },
      { id: 'fcs', name: 'FCS (CRC-32)', bitsOrBytes: '4 Bytes', value: '0x9E4A21B0', role: 'Checks bit corruption over entire frame — corrupt frames drop silently at switch/NIC.' },
    ],
  },
  'v1-c6-csma': {
    primitive: 'sequence-ladder',
    actors: ['PC-1', 'Shared Hub Wire', 'PC-2'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'PC-1', to: 'Shared Hub Wire', label: 'Carrier Sense: Wire Idle -> TX', detail: 'PC-1 listens first (CS), sees quiet wire, starts transmitting.', insight: 'CSMA/CD was mandatory when hubs shared 1 half-duplex copper domain.', tone: 'blue' },
      { stepNo: 2, from: 'PC-2', to: 'Shared Hub Wire', label: 'COLLISION! Simultaneous TX', detail: 'PC-2 also checked before PC-1 signal arrived -> signals collide!', insight: 'Both NICs detect voltage collision (CD) and blast a 32-bit Jam Signal.', tone: 'red', droppable: true, dropOutcome: 'Collision detected — random exponential backoff timer avoids synchronized re-collisions.' },
      { stepNo: 3, from: 'PC-1', to: 'PC-2', label: 'Random Backoff -> Clean Retry', detail: 'Random timers diverge; PC-1 finishes frame cleanly before PC-2 transmits.', insight: 'Modern full-duplex switches isolate every port into separate pairs — CSMA/CD is dead on Ethernet!', tone: 'green' },
    ],
  },
  'v1-c6-domains': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'pc1',
    dstNodeId: 'srv',
    nodes: [
      { id: 'pc1', label: 'Hub PC-1', sublabel: 'Same Collision Domain', x: 90, y: 75, role: 'pc' },
      { id: 'pc2', label: 'Hub PC-2', sublabel: 'Same Collision Domain', x: 90, y: 175, role: 'pc' },
      { id: 'hub', label: 'Legacy Hub', sublabel: '1 Collision, 1 Bcast', x: 245, y: 125, role: 'attacker' },
      { id: 'sw', label: 'Switch', sublabel: 'Per-Port Collision!', x: 400, y: 125, role: 'switch' },
      { id: 'rtr', label: 'Router', sublabel: 'Breaks Broadcast!', x: 545, y: 125, role: 'router' },
      { id: 'srv', label: 'WAN / VLAN 20', sublabel: 'Isolated Bcast', x: 545, y: 205, role: 'server' },
    ],
    edges: [
      { id: 'h1', from: 'pc1', to: 'hub', cost: 1, label: 'Shared Wire' },
      { id: 'h2', from: 'pc2', to: 'hub', cost: 1, label: 'Shared Wire' },
      { id: 's1', from: 'hub', to: 'sw', cost: 1, label: 'Switch Port 1' },
      { id: 'r1', from: 'sw', to: 'rtr', cost: 1, label: 'Router Port' },
      { id: 'r2', from: 'rtr', to: 'srv', cost: 1, label: 'Other Subnet' },
    ],
    faultPresets: [
      { id: 'sw-isolates', label: 'Switch vs Hub Domain Count', brokenEdgeIds: ['r2'], insight: 'Hub = 1 collision domain total; Switch = 1 separate collision domain PER PORT; Router = breaks BOTH Collision & Broadcast domains!' },
    ],
  },

  // Ch 7
  'v1-c7-mac': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'oui', name: 'OUI Vendor Prefix', bitsOrBytes: 'First 24 bits (3B)', value: '00:1A:2B', role: 'Assigned by IEEE to manufacturer (Cisco, Apple, Intel, VMware).' },
      { id: 'ig', name: 'I/G & U/L Bits (Byte 1)', bitsOrBytes: 'Bits 0–1', value: '0 = Unicast / Universal', role: 'If U/L bit = 1 (x2/x6/xA/xE second hex digit), OS randomized the MAC for Wi-Fi privacy!' },
      { id: 'nic', name: 'NIC Serial Specific', bitsOrBytes: 'Last 24 bits (3B)', value: '3C:4D:5E', role: 'Unique card identifier burned into adapter ROM (can be spoofed in software).', securityNote: 'Never trust MAC filtering alone for security — attackers spoof MACs trivially in 1 command!' },
    ],
  },
  'v1-c7-macflood': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Protected Port Security Switch',
    rightTitle: 'CAM Table Overflow (Fail-Open Hub Mode)',
    attackToggleLabel: 'Flood 10,000 Random Source MACs',
    defenseToggleLabel: 'Enable Switchport Port Security (Max 2 MACs)',
    normalExplanation: 'Normal switch learns valid workstation MACs and isolates unicast flows port-to-port (attacker sees zero other-host traffic).',
    attackExplanation: 'CAM OVERFLOW: Fake random Src MAC frames fill switch CAM memory -> legitimate MACs get evicted -> switch floods ALL traffic to attacker!',
    defenseExplanation: 'PORT SECURITY BLOCKED FLOOD: Exceeding max 2 MACs per port trips err-disable/restrict immediately — CAM table stays protected.',
    defaultLeftGauges: [
      { label: 'Switch CAM Table Memory Used', normalPct: 12, attackPct: 100, limitNote: 'Full CAM turns Switch into Broadcast Hub!' },
      { label: 'Attacker Visibility of Victim Unicast', normalPct: 0, attackPct: 100, limitNote: 'Flooded frames leak across ports' },
    ],
  },

  // Ch 8
  'v1-c8-vlan': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'pc10',
    dstNodeId: 'pc20',
    nodes: [
      { id: 'pc10', label: 'PC-10 (Sales)', sublabel: 'VLAN 10 Access', x: 100, y: 70, role: 'pc' },
      { id: 'sw1', label: 'Switch 1', sublabel: '802.1Q Trunk ->', x: 310, y: 120, role: 'switch' },
      { id: 'pc10b', label: 'PC-11 (Sales)', sublabel: 'VLAN 10 Remote', x: 520, y: 70, role: 'pc' },
      { id: 'pc20', label: 'PC-20 (IoT)', sublabel: 'VLAN 20 Isolated', x: 520, y: 185, role: 'attacker' },
    ],
    edges: [
      { id: 'a1', from: 'pc10', to: 'sw1', cost: 1, label: 'Access V10' },
      { id: 'a2', from: 'sw1', to: 'pc10b', cost: 1, label: 'Access V10' },
      { id: 'a3', from: 'sw1', to: 'pc20', cost: 1, label: 'Access V20 (L2 Blocked)', stpState: 'BLK' },
    ],
    faultPresets: [
      { id: 'vlan-iso', label: 'Test Broadcast From VLAN 10 -> VLAN 20', brokenEdgeIds: ['a3'], insight: 'Broadcasts in VLAN 10 reach PC-11 across trunk links, but NEVER leak into VLAN 20 at Layer 2 — requires a Layer 3 Router/SVI with ACL!', blockedOrDropped: true },
    ],
  },
  'v1-c8-8021q': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'dmac', name: 'Dst MAC', bitsOrBytes: '6B', value: 'BB:22', role: 'Target host MAC' },
      { id: 'smac', name: 'Src MAC', bitsOrBytes: '6B', value: 'AA:11', role: 'Sender host MAC' },
      { id: 'tpid', name: '802.1Q TPID', bitsOrBytes: '2B (Inserted)', value: '0x8100', role: 'Marks trunk frame carrying an 802.1Q VLAN tag!', mutatesPerHop: true, securityNote: 'Native VLAN leaves frames UNTAGGED on trunk — avoid using VLAN 1 to stop Double-Tagging!' },
      { id: 'vid', name: 'PRI + DEI + VLAN ID', bitsOrBytes: '2B (12-bit VID)', value: 'VLAN 10 (1..4094)', role: 'Carries exact VLAN number between switches across trunk links.', mutatesPerHop: true },
      { id: 'etype', name: 'Inner EtherType', bitsOrBytes: '2B', value: '0x0800 IPv4', role: 'Original protocol type shifted cleanly by 4 bytes.' },
    ],
  },
  'v1-c8-intervlan': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'PC-10 (VLAN 10)', role: 'Sender', srcMac: 'PC10', dstMac: 'SVI-GW', srcIp: '10.10.10.5', dstIp: '10.10.20.9', ttl: 64, changedFields: [], note: 'Targets Gateway because 10.10.20.9 is outside local VLAN 10.' },
      { hop: '802.1Q Trunk Up', role: 'Tagged Transit', srcMac: 'PC10', dstMac: 'SVI-GW', srcIp: '10.10.10.5', dstIp: '10.10.20.9', ttl: 64, changedFields: [], note: 'Carries Tag VID=10 across trunk to Router/L3 Switch interface.' },
      { hop: 'Router-on-a-Stick / SVI', role: 'L3 Routing + ACL', srcMac: 'SVI-V20', dstMac: 'PC20', srcIp: '10.10.10.5', dstIp: '10.10.20.9', ttl: 63, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'Routes from VLAN 10 sub-interface -> VLAN 20 sub-interface (TAG swaps 10 -> 20, TTL-1)!' },
    ],
  },
  'v1-c8-stp': {
    primitive: 'link-fail-graph',
    mode: 'stp-election',
    srcNodeId: 'sw1',
    dstNodeId: 'sw3',
    nodes: [
      { id: 'sw1', label: 'Core Root SW1', sublabel: 'Priority 4096 (Lowest!)', x: 310, y: 55, role: 'switch' },
      { id: 'sw2', label: 'Access SW2', sublabel: 'Priority 32768', x: 140, y: 175, role: 'switch' },
      { id: 'sw3', label: 'Access SW3', sublabel: 'Priority 32768', x: 480, y: 175, role: 'switch' },
    ],
    edges: [
      { id: 'l12', from: 'sw1', to: 'sw2', cost: 4, label: 'Root Port FWD' },
      { id: 'l13', from: 'sw1', to: 'sw3', cost: 4, label: 'Root Port FWD' },
      { id: 'l23', from: 'sw2', to: 'sw3', cost: 4, label: 'Loop Port BLK', stpState: 'BLK' },
    ],
    faultPresets: [
      { id: 'stp-cut', label: 'Pull SW1 <-> SW3 Fiber', brokenEdgeIds: ['l13'], insight: 'Without STP blocking Port SW2-SW3, Ethernet broadcasts loop infinitely in milliseconds! When primary link breaks, STP transitions SW2-SW3 (or RSTP instant) to FWD!' },
    ],
  },

  // Ch 9
  'v1-c9-lacp': {
    primitive: 'link-fail-graph',
    mode: 'lacp-bundle',
    srcNodeId: 'sw1',
    dstNodeId: 'sw2',
    nodes: [
      { id: 'sw1', label: 'Dist SW1', sublabel: 'LACP Active', x: 150, y: 120, role: 'switch' },
      { id: 'sw2', label: 'Access SW2', sublabel: 'Po1 Aggregate', x: 470, y: 120, role: 'switch' },
    ],
    edges: [
      { id: 'g1', from: 'sw1', to: 'sw2', cost: 1, label: 'Member Gi0/1 (1G)' },
      { id: 'g2', from: 'sw1', to: 'sw2', cost: 1, label: 'Member Gi0/2 (1G)' },
    ],
    faultPresets: [
      { id: 'pull-g1', label: 'Pull Member Gi0/1 Cable', brokenEdgeIds: ['g1'], insight: 'LACP Po1 keeps ALL traffic flowing seamlessly across Gi0/2 with zero STP reconvergence delay!' },
    ],
  },
  'v1-c9-fault': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Healthy Matching LACP Bundle',
    rightTitle: 'Passive-Passive / Duplex Mismatch Failure',
    attackToggleLabel: 'Simulate Speed / Passive-Passive Mismatch',
    normalExplanation: 'All LACP bundle ports match Speed, Duplex, Native VLAN, and Allowed VLANs -> STP treats the bundle as 1 fast link.',
    attackExplanation: 'BUNDLE DOWN: Passive <-> Passive never sends LACPDU hellos, or mismatched 100M/1G forces LACP to drop the misconfigured link!',
    defaultLeftGauges: [
      { label: 'Active Logical Aggregate Throughput', normalPct: 100, attackPct: 0, limitNote: 'Active+Active or Active+Passive required' },
    ],
  },

  // Ch 10 non-pilot
  'v1-c10-bin': {
    primitive: 'bit-strip',
    mode: 'bit-grid',
    defaultIp: '192.168.1.42',
    defaultCidr: 24,
  },
  'v1-c10-hdr': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'ver', name: 'Version & IHL', bitsOrBytes: '1B', value: 'IPv4 | 20B', role: 'IHL=5 means 5*4=20 bytes standard header without IP options.' },
      { id: 'ttl', name: 'TTL (Hop Limit)', bitsOrBytes: '1B', value: '64 (Win 128)', role: 'Decremented by 1 at EVERY router; 0 drops packet with ICMP Time Exceeded.', mutatesPerHop: true },
      { id: 'proto', name: 'Protocol', bitsOrBytes: '1B', value: '6 TCP | 17 UDP | 1 ICMP', role: 'Demux pointer telling IP which Transport protocol owns payload.' },
      { id: 'flags', name: 'Flags & Frag Offset', bitsOrBytes: '2B', value: 'DF=1, MF=0, Off=0', role: 'Controls fragmentation & byte offset of split chunks.' },
      { id: 'srcdst', name: 'Src IP + Dst IP', bitsOrBytes: '4B + 4B', value: '32-bit Addresses', role: 'End-to-end logical host addresses (rewritten ONLY by NAT).' },
    ],
  },

  // Ch 11
  'v1-c11-v6fmt': {
    primitive: 'bit-strip',
    mode: 'ipv6-compress',
    defaultIpv6: '2001:0db8:0000:0000:0000:ff00:0042:8329',
  },
  'v1-c11-ndp': {
    primitive: 'sequence-ladder',
    actors: ['IPv6 Host', 'All-Nodes/Sol-Node Multicast', 'IPv6 Router / Target'],
    messages: [
      { stepNo: 1, from: 'IPv6 Host', to: 'IPv6 Router / Target', label: 'ICMPv6 133: Router Solicitation (RS)', detail: 'New host asks local IPv6 routers for prefix via Multicast FF02::2 (No IPv4 broadcast!).', insight: 'IPv6 eliminates broadcast completely — Neighbor Discovery uses scoped ICMPv6 multicast.', tone: 'blue' },
      { stepNo: 2, from: 'IPv6 Router / Target', to: 'IPv6 Host', label: 'ICMPv6 134: Router Advertisement (RA) Prefix', detail: 'Router shares 64-bit network prefix -> Host builds SLAAC global IP automatically.', insight: 'Rogue RA attacks spoof Step 2 to become attacker MitM gateway unless RA Guard enabled!', tone: 'amber' },
      { stepNo: 3, from: 'IPv6 Host', to: 'All-Nodes/Sol-Node Multicast', label: 'NS (135) -> NA (136) Replaces ARP', detail: 'Solicited-Node Neighbor Solicitation maps target IPv6 -> MAC cleanly.', insight: 'NDP NS/NA replaces IPv4 ARP without noisy LAN broadcasts.', tone: 'green' },
    ],
  },
  'v1-c11-hdr': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'ver', name: 'Version + Traffic + Flow Label', bitsOrBytes: '4B', value: 'IPv6 | QoS Flow', role: 'Quick packet flow classification without inspecting encrypted L4.' },
      { id: 'len', name: 'Payload Length', bitsOrBytes: '2B', value: 'Fixed 40B Header!', role: 'Unlike IPv4 variable header, IPv6 is ALWAYS fixed 40 bytes -> fast ASIC routing!' },
      { id: 'nh', name: 'Next Header + Hop Limit', bitsOrBytes: '1B + 1B', value: 'TCP (6) | Limit 64', role: 'Replaces Protocol + TTL; IPv6 drops routers fragmenting packets in flight!' },
      { id: 'addrs', name: 'Src IPv6 + Dst IPv6', bitsOrBytes: '16B + 16B (128-bit)', value: 'Link-Local FE80:: / Global 2000::/3', role: 'Massive 3.4e38 space eliminates NAT workarounds.' },
    ],
  },

  // Ch 12
  'v1-c12-arp': {
    primitive: 'sequence-ladder',
    actors: ['PC-A (192.168.1.10)', 'LAN Broadcast (FF:FF..)', 'Gateway (.1.1)'],
    messages: [
      { stepNo: 1, from: 'PC-A (192.168.1.10)', to: 'LAN Broadcast (FF:FF..)', label: 'ARP Request: Who-Has 192.168.1.1?', detail: 'PC-A knows Gateway IP 192.168.1.1 but lacks L2 MAC address to build frame.', insight: 'ARP Request is Layer-2 Broadcast — stops at router boundary cleanly.', tone: 'amber' },
      { stepNo: 2, from: 'Gateway (.1.1)', to: 'PC-A (192.168.1.10)', label: 'ARP Reply: 192.168.1.1 is at CC:33:44 (Unicast)', detail: 'Gateway replies directly with its hardware MAC; PC-A writes dynamic ARP cache entry.', insight: 'Notice classic ARP has ZERO authentication — anyone can answer first or overwrite cache!', tone: 'green' },
    ],
  },
  'v1-c12-arpspoof': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Clean LAN Switch Path',
    rightTitle: 'Gratuitous ARP Poisoned Cache (MitM)',
    attackToggleLabel: 'Send Spoofed ARP Reply ("192.168.1.1 is at ATTACKER_MAC")',
    defenseToggleLabel: 'Enable Dynamic ARP Inspection (DAI + DHCP Snooping)',
    normalExplanation: 'Victim ARP cache maps Gateway IP 192.168.1.1 -> real Router MAC cleanly.',
    attackExplanation: 'ARP POISONED: Victim overwrites Router MAC with Attacker MAC (plus Router gets Victim MAC poisoned) -> bidirectional MitM intercept on local L2!',
    defenseExplanation: 'DAI BLOCKED SPOOF: Switch checks ARP Reply against DHCP Snooping trusted DB -> drops forged binding instantly.',
    defaultLeftGauges: [
      { label: 'Traffic Passing Through Attacker NIC', normalPct: 0, attackPct: 100, limitNote: 'Works ONLY on local L2 broadcast domain!' },
    ],
  },
  'v1-c12-ping': {
    primitive: 'sequence-ladder',
    actors: ['Endpoint (ping)', 'Target Server'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'Endpoint (ping)', to: 'Target Server', label: 'ICMP Type 8 Code 0: Echo Request (Seq=1)', detail: 'Sends L3 ICMP probe directly inside IP header (no TCP/UDP ports!).', insight: 'Ping uses ICMP Type 8 Request & tests L3 routing + firewall reachability.', tone: 'blue', droppable: true, dropOutcome: 'Request Timeout — either host down, firewall drops ICMP, or asymmetric return broken!' },
      { stepNo: 2, from: 'Target Server', to: 'Endpoint (ping)', label: 'ICMP Type 0 Code 0: Echo Reply (RTT=12ms)', detail: 'Target replies with Type 0 Echo Reply matching Identifier & Sequence.', insight: 'Low/consistent ping RTT validates connectivity, NOT application port 443 health!', tone: 'green' },
    ],
  },
  'v1-c12-trace': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Probe 1 (TTL=1)', role: 'Hits Hop 1 Router', srcMac: 'PC1', dstMac: 'R1', srcIp: '10.0.1.5', dstIp: '8.8.8.8', ttl: 0, changedFields: ['ttl'], note: 'R1 decrements TTL 1->0, drops probe, replies ICMP Type 11 Time Exceeded -> reveals R1 IP!' },
      { hop: 'Probe 2 (TTL=2)', role: 'Hits Hop 2 ISP', srcMac: 'R1', dstMac: 'ISP1', srcIp: '10.0.1.5', dstIp: '8.8.8.8', ttl: 0, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'Passes R1 (TTL 2->1), hits 0 at ISP Router -> reveals ISP IP!' },
      { hop: 'Probe 3 (TTL=3)', role: 'Reaches 8.8.8.8', srcMac: 'ISP1', dstMac: 'DNS', srcIp: '10.0.1.5', dstIp: '8.8.8.8', ttl: 1, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'Reaches destination! Replies UDP Port Unreachable (Linux) or Echo Reply (Windows).' },
    ],
  },

  // Ch 13 non-pilot
  'v1-c13-pmtud': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'cli',
    dstNodeId: 'srv',
    nodes: [
      { id: 'cli', label: 'Client (MTU 1500)', sublabel: 'Sends 1500B DF=1', x: 95, y: 120, role: 'pc' },
      { id: 'tun', label: 'GRE/VPN Tunnel', sublabel: 'Effective MTU 1400', x: 310, y: 120, role: 'router' },
      { id: 'fw', label: 'Over-Strict Firewall', sublabel: 'Drops ALL ICMP!', x: 430, y: 60, role: 'attacker' },
      { id: 'srv', label: 'Remote App Server', sublabel: 'Waits forever...', x: 540, y: 120, role: 'server' },
    ],
    edges: [
      { id: 't1', from: 'cli', to: 'tun', cost: 1, label: '1500B Packet' },
      { id: 't2', from: 'tun', to: 'srv', cost: 1, label: 'Tunnel Egress (1400 Max)' },
      { id: 't3', from: 'tun', to: 'fw', cost: 1, label: 'ICMP Type 3 Code 4' },
    ],
    faultPresets: [
      { id: 'blackhole', label: 'Block ICMP Frag-Needed (Black Hole!)', brokenEdgeIds: ['t2', 't3'], insight: 'Small SSH commands work while big TLS certificates/file downloads hang silently! Fix: permit ICMP Type 3 Code 4 + apply TCP MSS Clamping (1360B).', blockedOrDropped: true },
    ],
  },

  // Ch 14
  'v1-c14-tuple': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'tuple-5',
        label: 'Inspect Concurrent 5-Tuples',
        query: 'ss -tunap | Active Kernel Sockets',
        insight: 'Every connection is uniquely keyed by (Proto, Src IP, Src Port, Dst IP, Dst Port) — identical Destination :443 never collides thanks to unique ephemeral Source Ports!',
        columns: ['Proto', 'Src IP:Port', 'Dst IP:Port', 'Process'],
        rows: [
          { cells: ['TCP', '192.168.1.42:51001', '93.184.216.34:443', 'chrome.exe'], status: 'hit' },
          { cells: ['TCP', '192.168.1.42:51002', '93.184.216.34:443', 'chrome.exe'], status: 'hit' },
          { cells: ['UDP', '192.168.1.42:60120', '1.1.1.1:53', 'dns-client'], status: 'hit' },
        ],
      },
    ],
  },
  'v1-c14-state': {
    primitive: 'rule-funnel',
    mode: 'sg-vs-nacl',
    naclReturnRulePresent: false,
  },

  // Ch 15 non-pilot
  'v1-c15-hdr': {
    primitive: 'byte-map',
    mode: 'tcp-flags',
    fields: [],
  },
  'v1-c15-fsm': {
    primitive: 'state-machine',
    mode: 'fsm',
    initialState: 'LISTEN',
  },
  'v1-c15-atk': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Normal Completed Handshakes',
    rightTitle: 'SYN Flood / Spoofed RST Injection',
    attackToggleLabel: 'Simulate Spoofed SYN Flood / Off-Path RST',
    defenseToggleLabel: 'Enable Kernel SYN Cookies',
    normalExplanation: 'Normal clients complete Step 3 ACK cleanly — SYN_RCVD memory clears immediately.',
    attackExplanation: 'SYN Flood blasts spoofed SYNs whose SYN-ACK replies go into black holes -> SYN backlog fills 100%, blocking real users!',
    defenseExplanation: 'SYN Cookies encode sequence math statelessly in ISN — attacker half-open queue pressure drops to 0%.',
    defaultLeftGauges: [
      { label: 'Half-Open SYN_RCVD Queue Saturation', normalPct: 6, attackPct: 100, limitNote: 'Kernel limit drops legitimate clients' },
    ],
  },

  // Ch 16 non-pilot
  'v1-c16-retx': {
    primitive: 'sequence-ladder',
    actors: ['Sender', 'Receiver'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'Sender', to: 'Receiver', label: 'Seg 1 (Bytes 1–1000) -> OK', detail: 'Arrives cleanly; Receiver expects 1001 next.', insight: 'TCP ACKs are cumulative: Ack=X means all bytes < X arrived safely.', tone: 'green' },
      { stepNo: 2, from: 'Sender', to: 'Receiver', label: 'Seg 2 (Bytes 1001–2000) -> LOST!', detail: 'Packet #2 dropped in congested queue while Seg 3–5 arrive.', insight: 'Receiver buffers Seg 3, 4, 5 out-of-order and sends 3x Dup-ACK 1001!', tone: 'red', droppable: true, dropOutcome: 'Triple Dup-ACK triggers Fast Retransmit immediately WITHOUT waiting for long 1s RTO!' },
      { stepNo: 3, from: 'Receiver', to: 'Sender', label: 'Dup-ACK 1001 (x3) -> Fast Retransmit Seg 2!', detail: 'Sender immediately resends missing Seg 2 (1001–2000).', insight: 'Seeing [TCP Dup ACK] spikes in Wireshark instantly pinpoints segment loss mid-stream.', tone: 'amber' },
    ],
  },
  'v1-c16-rwnd': {
    primitive: 'slider-gauge',
    mode: 'perf-budget',
    sliderLabel: 'Receiver App Read Buffer Space (rwnd)',
    min: 0,
    max: 64,
    step: 8,
    defaultVal: 48,
    unit: ' KB',
    presets: [{ label: 'Zero Window (0 KB)', value: 0, note: 'Sender freezes!' }, { label: 'Throttled (16 KB)', value: 16, note: 'Small bursts' }, { label: 'Healthy (64 KB)', value: 64, note: 'Full stream' }],
    bands: [
      { maxVal: 0, tone: 'bad', summary: 'TCP ZERO WINDOW (`Win=0`): App stopped draining recv buffer -> Receiver tells Sender FREEZE to avoid memory drop!', metrics: [{ label: 'Wireshark Clue', value: 'TCP ZeroWindow / Window Probe' }, { label: 'Bottleneck', value: 'Slow Receiver App CPU/Disk (Not Network!)' }] },
      { maxVal: 24, tone: 'warn', summary: 'Tight rwnd Flow Control: Sender caps in-flight bytes strictly below 24 KB.', metrics: [{ label: 'Flow Control Owner', value: 'Receiver Buffer Space' }] },
      { maxVal: 64, tone: 'good', summary: 'Ample Receive Window (64 KB): App drains cleanly; throughput limited only by cwnd or link speed.', metrics: [{ label: 'Status', value: 'Smooth Pipelining' }] },
    ],
  },

  // Ch 17
  'v1-c17-udp': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'sp', name: 'Source Port', bitsOrBytes: '2 Bytes', value: 'Ephemeral 54112', role: 'Optional return port on connectionless datagrams.' },
      { id: 'dp', name: 'Destination Port', bitsOrBytes: '2 Bytes', value: '53 DNS / 67 DHCP / 123 NTP', role: 'Target UDP service listener.' },
      { id: 'len', name: 'Length', bitsOrBytes: '2 Bytes', value: 'Header (8B) + Data', role: 'Minimal 8-byte total header vs TCP 20B minimum.' },
      { id: 'chk', name: 'Checksum', bitsOrBytes: '2 Bytes', value: 'CRC Detect Only', role: 'Corrupt datagrams drop quietly with zero retransmission.' },
    ],
  },
  'v1-c17-atk': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Normal UDP Query (DNS / NTP)',
    rightTitle: 'UDP Spoofed Source Amplification Flood',
    attackToggleLabel: 'Spoof Victim Src IP -> Reflect x50 Replies',
    defenseToggleLabel: 'Disable Open Resolvers / Enable BCP 38 uRPF',
    normalExplanation: 'Legitimate UDP client sends small DNS/NTP query and receives 1 normal answer.',
    attackExplanation: 'No 3-way handshake lets attackers forge Victim Src IP easily — open DNS/NTP servers blast massive amplified replies at Victim!',
    defenseExplanation: 'uRPF drops spoofed source packets leaving attacker ISP edge, halting amplification.',
    defaultLeftGauges: [
      { label: 'Amplified Victim Bandwidth Load', normalPct: 10, attackPct: 98, limitNote: 'UDP statelessness allows blind source spoofing!' },
    ],
  },

  // Ch 18 non-pilot
  'v1-c18-ad': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'ad-tie',
        label: 'Exact Same /24 From 3 Sources',
        query: 'Router learned 10.20.0.0/24 via Static, OSPF & RIP -> Which enters RIB?',
        insight: 'ONLY for identical prefix lengths, lowest Administrative Distance wins (Connected 0 < Static 1 < eBGP 20 < OSPF 110 < RIP 120)!',
        columns: ['Protocol', 'Prefix', 'AD', 'Status'],
        rows: [
          { cells: ['Static', '10.20.0.0/24', '1', 'INSTALLED WINNER'], status: 'hit' },
          { cells: ['OSPF', '10.20.0.0/24', '110', 'Backup Only'], status: 'miss' },
          { cells: ['RIP', '10.20.0.0/24', '120', 'Ignored'], status: 'miss' },
        ],
      },
    ],
  },
  'v1-c18-hops': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Host PC -> SW1', role: 'Local Frame', srcMac: 'PC-MAC', dstMac: 'R1-G0', srcIp: '192.168.1.5', dstIp: '10.9.9.9', ttl: 64, changedFields: [], note: 'Frame addresses next-hop Gateway MAC; IP matches final Server.' },
      { hop: 'Router R1 -> R2', role: 'Transit L3 Hop 1', srcMac: 'R1-G1', dstMac: 'R2-G0', srcIp: '192.168.1.5', dstIp: '10.9.9.9', ttl: 63, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'R1 rewrites L2 MACs for wire link 2 and decrements TTL=63; L3 IP UNCHANGED.' },
      { hop: 'Router R2 -> Server', role: 'Final L2 Delivery', srcMac: 'R2-G1', dstMac: 'SRV-MAC', srcIp: '192.168.1.5', dstIp: '10.9.9.9', ttl: 62, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'Final hop rewrites L2 MAC to target server MAC; TTL=62.' },
    ],
  },

  // Ch 19
  'v1-c19-static': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'hq',
    dstNodeId: 'branch',
    nodes: [
      { id: 'hq', label: 'HQ Router', sublabel: 'AD 1 Main / AD 5 Backup', x: 110, y: 120, role: 'router' },
      { id: 'isp1', label: 'Primary MPLS', sublabel: 'AD 1 Static Route', x: 320, y: 60, role: 'switch' },
      { id: 'isp2', label: 'Backup 5G WAN', sublabel: 'Floating AD 5 Route', x: 320, y: 185, role: 'server' },
      { id: 'branch', label: 'Branch 10.5.0.0/24', sublabel: 'Target LAN', x: 520, y: 120, role: 'pc' },
    ],
    edges: [
      { id: 'p1', from: 'hq', to: 'isp1', cost: 1, label: 'Primary AD 1' },
      { id: 'p2', from: 'isp1', to: 'branch', cost: 1 },
      { id: 'b1', from: 'hq', to: 'isp2', cost: 5, label: 'Floating AD 5' },
      { id: 'b2', from: 'isp2', to: 'branch', cost: 5 },
    ],
    faultPresets: [
      { id: 'cut-pri', label: 'Primary Fiber Cut (Switch to Floating AD 5)', brokenEdgeIds: ['p1'], insight: 'Higher-AD Floating Static route stays dormant in standby until the Primary AD 1 interface goes down, then immediately enters the routing table!' },
    ],
  },
  'v1-c19-loop': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'r1',
    dstNodeId: 'null0',
    nodes: [
      { id: 'r1', label: 'Core Router R1', sublabel: 'Has /20 Summary', x: 150, y: 120, role: 'router' },
      { id: 'r2', label: 'Edge Router R2', sublabel: '0.0.0.0/0 -> R1!', x: 460, y: 120, role: 'router' },
      { id: 'null0', label: 'Null0 Discard Sink', sublabel: 'Stops Loop!', x: 305, y: 195, role: 'server' },
    ],
    edges: [
      { id: 'l1', from: 'r1', to: 'r2', cost: 1, label: 'Default -> R2' },
      { id: 'n1', from: 'r1', to: 'null0', cost: 2, label: 'Summary Discard Route Null0' },
    ],
    faultPresets: [
      { id: 'no-null', label: 'Ping Unassigned IP Inside Summary Block', brokenEdgeIds: [], insight: 'Without `ip route summary Null0`, unused IPs ping-pong endlessly between R1 and R2 until TTL=0! Null0 cleanly drops blackholed traffic.' },
    ],
  },

  // Ch 20
  'v1-c20-dvls': {
    primitive: 'link-fail-graph',
    mode: 'ospf-cost',
    srcNodeId: 'r1',
    dstNodeId: 'r4',
    nodes: [
      { id: 'r1', label: 'R1 Start', sublabel: 'Area 0', x: 95, y: 120, role: 'router' },
      { id: 'r2', label: 'R2 (Fast 10G)', sublabel: 'OSPF Cost 1', x: 310, y: 60, role: 'router' },
      { id: 'r3', label: 'R3 (Slow 100M)', sublabel: 'OSPF Cost 10', x: 310, y: 185, role: 'router' },
      { id: 'r4', label: 'R4 Server', sublabel: 'Target', x: 525, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'e12', from: 'r1', to: 'r2', cost: 1, label: 'Cost 1 (10G)' },
      { id: 'e24', from: 'r2', to: 'r4', cost: 1, label: 'Cost 1 (10G)' },
      { id: 'e13', from: 'r1', to: 'r3', cost: 10, label: 'Cost 10 (100M)' },
      { id: 'e34', from: 'r3', to: 'r4', cost: 10, label: 'Cost 10 (100M)' },
    ],
    faultPresets: [
      { id: 'cut-fast', label: 'Break R2 10G Link (SPF Reroute)', brokenEdgeIds: ['e12'], insight: 'OSPF chooses lowest cumulative bandwidth cost (1+1=2 beats 10+10=20, unlike RIP hop-counting!), then runs instant Dijkstra SPF across backup path!' },
    ],
  },
  'v1-c20-ospf': {
    primitive: 'state-machine',
    mode: 'fsm',
    initialState: 'DOWN',
    states: [
      { id: 'DOWN', label: '1. Down', summary: 'No OSPF Hello received yet on multicast 224.0.0.5.' },
      { id: 'INIT', label: '2. Init / 2-Way', summary: 'Hellos exchanged; neighbors see own Router ID -> DR/BDR elected on Ethernet.' },
      { id: 'EXCHANGE', label: '3. ExStart / Loading', summary: 'Neighbors swap DBD database summaries & request missing LSAs.' },
      { id: 'FULL', label: '4. FULL Adjacency', summary: 'LSDB 100% synchronized — Dijkstra SPF computes routing table cleanly!' },
    ],
    transitions: [
      { from: 'DOWN', event: 'Recv Hello (See Peer)', to: 'INIT', reason: 'Hello parameters (Area ID, Timers, Auth, Subnet) match!' },
      { from: 'INIT', event: 'Confirm DR/BDR + DBD Sync', to: 'EXCHANGE', reason: 'Both sides enter database descriptor synchronization.' },
      { from: 'EXCHANGE', event: 'LSA Update Complete', to: 'FULL', reason: 'Full OSPF adjacency established cleanly.' },
      { from: 'FULL', event: 'Area/Timer Mismatch Fault', to: 'DOWN', reason: 'Dead timer expiry drops neighbor adjacency back to DOWN.' },
    ],
  },
  'v1-c20-auth': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'SHA/MD5 Authenticated OSPF Peer',
    rightTitle: 'Unauthenticated Rogue Route Injection',
    attackToggleLabel: 'Inject Rogue OSPF Hello + Fake /24 LSA',
    defenseToggleLabel: 'Require OSPF Key-Chain Cryptographic Auth',
    normalExplanation: 'Valid OSPF neighbors sign every LSA update with shared cryptographic digest.',
    attackExplanation: 'Without OSPF authentication, a rogue node on the LAN segment injects fake lowest-cost routes and intercepts subnet traffic!',
    defenseExplanation: 'AUTH VERIFIED: Unsigned rogue Hello/LSA packet rejected immediately at interface boundary.',
    defaultLeftGauges: [
      { label: 'Routing Table Integrity Compromise', normalPct: 0, attackPct: 95, limitNote: 'Authenticate OSPF/EIGRP/BGP peerings + passive-interface on user LANs!' },
    ],
  },

  // Ch 21
  'v1-c21-ebgp': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'as1',
    dstNodeId: 'as3',
    nodes: [
      { id: 'as1', label: 'AS 65001 (You)', sublabel: 'eBGP Edge', x: 110, y: 120, role: 'router' },
      { id: 'as2', label: 'AS 65002 (Transit)', sublabel: 'Prepends 65002', x: 320, y: 65, role: 'router' },
      { id: 'as3', label: 'AS 65003 (Dest)', sublabel: '198.51.100.0/24', x: 525, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'e1', from: 'as1', to: 'as2', cost: 1, label: 'eBGP TCP:179' },
      { id: 'e2', from: 'as2', to: 'as3', cost: 1, label: 'AS_PATH=[65002,65003]' },
      { id: 'e3', from: 'as1', to: 'as3', cost: 5, label: 'Direct Peer Backup' },
    ],
    faultPresets: [
      { id: 'loop-drop', label: 'Test BGP AS_PATH Loop Rejection', brokenEdgeIds: ['e1'], insight: 'BGP rejects any route update whose AS_PATH already contains its own ASN (65001) — guaranteeing loop-free global Internet routing!' },
    ],
  },
  'v1-c21-path': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '10.0.50.14', dstPort: '179' },
    testPackets: [
      { label: 'Evaluate Weight -> LocalPref -> AS_PATH', pkt: { proto: 'TCP', src: '10.0.50.14', dstPort: '179' } },
    ],
    rules: [
      { id: 'BGP1', action: 'ALLOW', proto: 'TCP', src: 'ANY', dstPort: '179', note: '1. Highest Cisco Weight (Local Router Only)' },
      { id: 'BGP2', action: 'ALLOW', proto: 'TCP', src: '10.0.50.14', dstPort: '179', note: '2. Highest Local Preference (Whole AS Outbound)' },
      { id: 'BGP3', action: 'ALLOW', proto: 'TCP', src: 'ANY', dstPort: '179', note: '3. Shortest AS_PATH Length (Fewer Autonomous Systems)' },
      { id: 'BGP4', action: 'ALLOW', proto: 'TCP', src: 'ANY', dstPort: '179', note: '4. Lowest Origin & MED Tie-Breakers' },
    ],
  },
  'v1-c21-hijack': {
    primitive: 'link-fail-graph',
    mode: 'bgp-hijack',
    srcNodeId: 'user',
    dstNodeId: 'real',
    nodes: [
      { id: 'user', label: 'Victim AS', sublabel: 'Sending Traffic', x: 95, y: 120, role: 'pc' },
      { id: 'isp', label: 'Global Transit', sublabel: 'Uses LPM + RPKI', x: 300, y: 120, role: 'router' },
      { id: 'real', label: 'Legit Origin AS', sublabel: 'Owns 203.0.113.0/23', x: 525, y: 65, role: 'server' },
      { id: 'rogue', label: 'Hijacker AS 666', sublabel: 'Leaks /24!', x: 525, y: 185, role: 'attacker' },
    ],
    edges: [
      { id: 'e1', from: 'user', to: 'isp', cost: 1, label: 'Lookup /23 vs /24' },
      { id: 'e2', from: 'isp', to: 'real', cost: 2, label: 'Legit /23' },
      { id: 'e3', from: 'isp', to: 'rogue', cost: 1, label: 'Hijacked /24 (More Specific!)' },
    ],
    faultPresets: [
      { id: 'hijack-live', label: 'Hijacker Announces /24 Without RPKI', brokenEdgeIds: ['e2'], hijackBanner: 'BGP HIJACKED via LPM (/24 beats /23)', insight: 'Because /24 is more specific than /23, global routers divert all victim traffic straight to Hijacker AS unless RPKI ROA invalid drops are enforced!', blockedOrDropped: true },
      { id: 'rpki-on', label: 'Enable RPKI ROA Validation (Drop Invalid /24)', brokenEdgeIds: ['e3'], insight: 'RPKI checks cryptographically signed ROAs — illegitimate /24 announcement from Hijacker AS is dropped cleanly and traffic flows to Legit AS!' },
    ],
  },
};
