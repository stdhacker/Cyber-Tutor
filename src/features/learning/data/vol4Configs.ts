import type { TopicWidgetConfig } from '../../../types/learning';

export const VOL4_WIDGETS: Record<string, TopicWidgetConfig> = {
  // Ch 63 (Previously Missing!)
  'v4-c63-sock': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'r1', name: 'Partial recv(1024) Chunk 1', bitsOrBytes: 'Fragmented TCP Stream', value: 'HTTP/1.1 200 OK\\r\\nSer', role: 'TCP is a byte stream, NOT message frames — one `sock.recv()` frequently stops mid-header!', securityNote: 'Loop until delimiter/Content-Length! Never trust `recv()` once in SOC triage scripts.' },
      { id: 'r2', name: 'Partial recv(1024) Chunk 2', bitsOrBytes: 'Remaining Bytes', value: 'ver: nginx\\r\\n\\r\\nBody', role: 'Looping read accumulates full banner/TLS certificate safely.' },
    ],
  },
  'v4-c63-ssh': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Pinned Host Key (`RejectPolicy`)',
    rightTitle: 'Blind `AutoAddPolicy` + Agent Forwarding (`-A`)',
    attackToggleLabel: 'Connect Through MitM Proxy With Paramiko `AutoAddPolicy()`',
    defenseToggleLabel: 'Enforce Explicit `known_hosts` + Use ProxyJump `-J` (Not `-A`)',
    normalExplanation: 'Verifying SSH server Ed25519 fingerprints blocks active SSH MitM attackers automatically.',
    attackExplanation: 'TWO RISKS: `AutoAddPolicy` trusts ANY MitM fake key silently; `ssh -A` exposes your live agent UNIX socket to root attackers on compromised jump boxes!',
    defenseExplanation: 'Use `ProxyJump (-J)` cleanly instead of Agent Forwarding `-A` so private keys never touch intermediate servers.',
    defaultLeftGauges: [
      { label: 'SSH Key Theft / Silent MitM Susceptibility', normalPct: 0, attackPct: 95, limitNote: 'Prefer `ssh -J bastion target` over `-A` agent forwarding!' },
    ],
  },

  // Ch 64 (Previously Missing!)
  'v4-c64-scans': {
    primitive: 'event-lanes',
    mode: 'scan-matrix',
    lanes: [],
    records: [],
    scanMatrixModes: [
      {
        id: 'horiz',
        label: 'Horizontal Sweep (1 Port -> Subnet)',
        summary: 'Horizontal Scan hits ONE target port (:445 SMB) across EVERY IP in the subnet — classic worm/ransomware propagation prep!',
        hosts: ['10.0.1.10', '10.0.1.11', '10.0.1.12', '10.0.1.13'],
        ports: ['22', '80', '443', '445', '3389'],
        hits: ['10.0.1.10|445', '10.0.1.11|445', '10.0.1.12|445', '10.0.1.13|445'],
      },
      {
        id: 'vert',
        label: 'Vertical Port Scan (Many Ports -> 1 Host)',
        summary: 'Vertical Scan sweeps MANY ports (:22, :80, :443, :445, :3389) on ONE high-value server — classic Nmap service enumeration!',
        hosts: ['10.0.1.10', '10.0.1.11', '10.0.1.12', '10.0.1.13'],
        ports: ['22', '80', '443', '445', '3389'],
        hits: ['10.0.1.11|22', '10.0.1.11|80', '10.0.1.11|443', '10.0.1.11|445', '10.0.1.11|3389'],
      },
    ],
  },
  'v4-c64-fp': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'ttl', name: 'Initial IP TTL Signature', bitsOrBytes: '1 Byte', value: '64 Linux/Mac | 128 Windows | 255 Cisco', role: 'Decremented by each router hop — subtracting hop count guesses original OS.', mutatesPerHop: true },
      { id: 'win', name: 'SYN Window & Options Order', bitsOrBytes: 'TCP Options', value: 'MSS,SACK,TS,NOP,WScale', role: 'OS stacks arrange TCP options distinctly (`p0f` passive OS fingerprinting).', securityNote: 'Reverse proxies/NAT normalize TTL/Window so SOC sensors see the PROXY OS, not original client!' },
    ],
  },

  // Ch 65
  'v4-c65-arp': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Protected Access Switch (DAI Enabled)',
    rightTitle: 'Bidirectional ARP Poisoning (MitM)',
    attackToggleLabel: 'Poison Victim (.10 -> Attacker) + Router (.1 -> Attacker)',
    defenseToggleLabel: 'Enable Switch `ip arp inspection` + Port Security',
    normalExplanation: 'Workstations send frames directly to true Router MAC without crossing third-party NICs.',
    attackExplanation: 'MITM INTERCEPTION: Attacker steals BOTH directions silently (`ip_forward=1`) — sniffs cleartext & runs SSLstrip.',
    defenseExplanation: 'DAI intercepts invalid ARP Replies -> drops frame cleanly and alerts switch syslog!',
    defaultLeftGauges: [
      { label: 'LAN Traffic Intercepted by Attacker', normalPct: 0, attackPct: 100, limitNote: 'Catchable via duplicate-IP syslog alerts & gratuitous ARP spikes' },
    ],
  },
  'v4-c65-dhcp': {
    primitive: 'sequence-ladder',
    actors: ['Victim Host', 'Authorized DHCP (Starved!)', 'Rogue DHCP Attacker'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'Rogue DHCP Attacker', to: 'Authorized DHCP (Starved!)', label: 'DHCP Starvation: Spoof 250 Random MAC DISCOVERs', detail: 'Attacker exhausts every IP inside legitimate DHCP lease scope!', insight: 'Port Security MAC limits stop DHCP Starvation immediately!', tone: 'red' },
      { stepNo: 2, from: 'Rogue DHCP Attacker', to: 'Victim Host', label: 'Rogue DHCP Offer (GW=Attacker, Evil DNS=Attacker)', detail: 'Legit DHCP has zero leases left -> Victim accepts Rogue Gateway & DNS!', insight: 'Enable Switch DHCP Snooping marking ONLY core uplinks as `trust`!', tone: 'amber', droppable: true, dropOutcome: 'DHCP Snooping DROPS Offer arriving from untrusted user port!' },
    ],
  },

  // Ch 66 (Previously Missing!)
  'v4-c66-dnsspoof': {
    primitive: 'sequence-ladder',
    actors: ['Target Browser / Resolver', 'Attacker / Spoofer', 'Real Bank / 127.0.0.1'],
    messages: [
      { stepNo: 1, from: 'Attacker / Spoofer', to: 'Target Browser / Resolver', label: 'DNS Cache Poisoning: Race Fake TXID Before Auth Reply', detail: 'Injects rogue IP into resolver cache for everyone using that server unless DNSSEC validates signatures!', insight: 'Source Port Randomization + DNSSEC block cache poisoning cleanly.', tone: 'red' },
      { stepNo: 2, from: 'Target Browser / Resolver', to: 'Real Bank / 127.0.0.1', label: 'DNS Rebinding: TTL=0 Swaps `evil.com` -> `127.0.0.1`!', detail: 'First lookup resolves to Attacker IP; 1s later evil JS fetches `evil.com` which now resolves to `127.0.0.1` admin port bypassing SOP!', insight: 'Stop DNS Rebinding by validating `Host` headers AND blocking public DNS returning private RFC1918/loopback IPs!', tone: 'amber' },
    ],
  },
  'v4-c66-amp': {
    primitive: 'slider-gauge',
    mode: 'amplification',
    sliderLabel: 'DNS / NTP Amplification Factor',
    min: 1,
    max: 60,
    step: 5,
    defaultVal: 45,
    unit: 'x',
    presets: [{ label: '1x (Normal)', value: 1, note: 'Equal reply' }, { label: 'DNS ANY (30x)', value: 30, note: 'Heavy amplify' }, { label: 'NTP monlist (55x)', value: 55, note: 'Extreme DDoS!' }],
  },
  'v4-c66-urpf': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'urpf-strict',
        label: 'Test Strict uRPF Anti-Spoof Check',
        query: 'Packet arrives on `eth1` claiming Source IP = 8.8.8.8 -> Check Reverse Routing Table!',
        insight: 'uRPF (Unicast Reverse Path Forwarding) checks: "If I replied to this Source IP, would I exit THIS SAME ingress interface?" If NO -> Spoofed packet DROPPED at ISP edge (BCP 38)!',
        columns: ['Src IP Claimed', 'Ingress Interface', 'Best Return Route Interface', 'uRPF Verdict'],
        rows: [
          { cells: ['192.168.50.10', 'eth0 (Customer LAN)', 'eth0 (192.168.50.0/24)', 'PASS (Authentic Source)'], status: 'hit' },
          { cells: ['8.8.8.8 (Spoofed!)', 'eth0 (Customer LAN)', 'eth1 (ISP WAN)', 'DROP (Asymmetric Spoof!)'], status: 'warn' },
        ],
      },
    ],
  },

  // Ch 67 non-pilot
  'v4-c67-mit': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'bot',
    dstNodeId: 'origin',
    nodes: [
      { id: 'bot', label: 'Volumetric Botnet', sublabel: '100 Gbps Flood', x: 95, y: 120, role: 'attacker' },
      { id: 'scrub', label: 'BGP Anycast Scrubbing', sublabel: 'Filters Bad Flows', x: 315, y: 65, role: 'router' },
      { id: 'origin', label: 'Target Origin App', sublabel: 'Receives Clean Only', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'd1', from: 'bot', to: 'origin', cost: 2, label: 'Direct Pipe Flooded!' },
      { id: 's1', from: 'bot', to: 'scrub', cost: 1, label: 'BGP Diverts Prefix' },
      { id: 's2', from: 'scrub', to: 'origin', cost: 1, label: 'Clean Tunnel Back' },
    ],
    faultPresets: [
      { id: 'divert', label: 'Activate Anycast Scrubbing Center BGP Reroute', brokenEdgeIds: ['d1'], insight: 'Distinguish attacks from Flash Crowds cleanly (e.g., normal browsers follow cookies/JS/CSS fetches across Geo distribution, bots blast narrow repeated flood packets) then divert via Anycast scrubbing!' },
    ],
  },

  // Ch 68 (Previously Missing!)
  'v4-c68-lat': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'phish',
    dstNodeId: 'dc',
    nodes: [
      { id: 'phish', label: 'Compromised PC-1', sublabel: '10.1.5.20', x: 95, y: 120, role: 'attacker' },
      { id: 'adm', label: 'PC-2 IT Admin', sublabel: 'SMB :445 / WinRM 5985', x: 310, y: 65, role: 'pc' },
      { id: 'dc', label: 'Domain Controller', sublabel: 'NTDS Target', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'l1', from: 'phish', to: 'adm', cost: 1, label: 'Pass-the-Hash SMB' },
      { id: 'l2', from: 'adm', to: 'dc', cost: 1, label: 'Kerberos / DCSync' },
    ],
    faultPresets: [
      { id: 'contain', label: 'EDR Network Contain Host + Block East-West 445/5985', brokenEdgeIds: ['l1'], insight: 'Workstations rarely legitimately initiate SMB 445 / WinRM 5985 to OTHER peer workstations — isolate host via EDR & rotate exposed Kerberos/NTLM accounts!', blockedOrDropped: true },
    ],
  },
  'v4-c68-pivot': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'C2 Operator -> Compromised Web', role: 'Chisel / SSH Tunnel', srcMac: 'WAN', dstMac: 'DMZ', srcIp: '198.51.100.77', dstIp: '203.0.113.5:443', ttl: 54, changedFields: [], note: 'Attacker encapsulates SOCKS5 proxy inside encrypted outbound HTTPS/SSH back to C2.' },
      { hop: 'Compromised Web -> Internal DB', role: 'East-West Pivot!', srcMac: 'DMZ', dstMac: 'LAN', srcIp: '10.50.0.10:51920', dstIp: '10.10.2.8:1433', ttl: 63, changedFields: ['srcIp', 'dstIp', 'ttl'], note: 'Internal DB Firewall sees connection coming FROM internal Web Server IP (`10.50.0.10`) cleanly bypassing perimeter!' },
    ],
  },

  // Ch 69 (Previously Missing!)
  'v4-c69-evasion': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Normalizing Inline Sensor (Safe Reassembly)',
    rightTitle: 'Ambiguous Overlapping Fragment Evasion',
    attackToggleLabel: 'Send Overlapping TCP/IP Chunks With Tight TTL=2',
    defenseToggleLabel: 'Enable Stream Normalization Before Signature Scan',
    normalExplanation: 'Stream normalizer enforces identical fragment & TTL timeouts to destination OS so evasion never hides exploit payloads.',
    attackExplanation: 'Evasion risk: Low-TTL junk packet expires BEFORE reaching server while passive IDS sees it and skips matching real exploit bytes!',
    defenseExplanation: 'NORMALIZED: Inconsistent overlapping segments resolved or dropped cleanly before reaching host.',
    defaultLeftGauges: [
      { label: 'Signature Blind Spot Caused by Ambiguous Packets', normalPct: 0, attackPct: 88, limitNote: 'Target-based stream reassembly aligns IDS with endpoint OS behavior' },
    ],
  },
  'v4-c69-rollout': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '10.0.50.14', dstPort: '443' },
    testPackets: [{ label: 'Safe Production Rollout Gate Check', pkt: { proto: 'TCP', src: '10.0.50.14', dstPort: '443' } }],
    rules: [
      { id: 'P1', action: 'ALLOW', proto: 'TCP', src: 'ANY', dstPort: '443', note: '1. Passive IDS Monitor Only (2 Weeks Baseline)' },
      { id: 'P2', action: 'ALLOW', proto: 'TCP', src: 'ANY', dstPort: '443', note: '2. Tune False Positives + Whitelist Scanners' },
      { id: 'P3', action: 'DENY', proto: 'TCP', src: '10.0.50.0/24', dstPort: '443', note: '3. Enable Inline Drop STRICTLY on Verified High-Confidence Rules!' },
    ],
  },

  // Ch 70 (Previously Missing!)
  'v4-c70-nta': {
    primitive: 'event-lanes',
    mode: 'spl-pipeline',
    lanes: [],
    records: [],
    splStages: [
      { pipe: '1. Statistics -> Protocol Hierarchy (Never Scroll 100k Rows!)', rowsOut: 100000, preview: ['94% TLS/HTTPS | 4% DNS | 2% Cleartext TCP/8080 (Suspicious!)'], note: 'Spot abnormal protocols immediately in seconds rather than reading packet #1!' },
      { pipe: '2. Conversations -> Sort Highest Bytes / Packet Count', rowsOut: 14, preview: ['10.10.5.42 <-> 198.51.100.88:8080 (88 MB Outbound Exfil!)'], note: 'Filter cleanly (`ip.addr == 198.51.100.88`) to isolate the active incident host.' },
      { pipe: '3. Right-Click -> Follow TCP Stream / Export Objects', rowsOut: 1, preview: ['POST /upload HTTP/1.1 -> Secret archive chunked out!'], note: 'Reassemble full attacker commands cleanly in 5 minutes.' },
    ],
  },
  'v4-c70-fan': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'hub',
    dstNodeId: 'c1',
    nodes: [
      { id: 'hub', label: '10.0.5.20 (Scanner)', sublabel: 'High Fan-Out 1 -> 200', x: 110, y: 120, role: 'attacker' },
      { id: 'c1', label: 'Target 1', sublabel: 'Port 445', x: 350, y: 55, role: 'pc' },
      { id: 'c2', label: 'Target 2', sublabel: 'Port 445', x: 350, y: 120, role: 'pc' },
      { id: 'c3', label: 'Target 3+', sublabel: 'Port 445', x: 350, y: 185, role: 'pc' },
      { id: 'c2s', label: 'External C2 Drop', sublabel: 'High Fan-In N -> 1', x: 540, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'f1', from: 'hub', to: 'c1', cost: 1, label: 'Fan-Out Worm' },
      { id: 'f2', from: 'hub', to: 'c2', cost: 1 },
      { id: 'f3', from: 'hub', to: 'c3', cost: 1 },
      { id: 'in1', from: 'c2', to: 'c2s', cost: 2, label: 'Infected Hosts -> 1 C2' },
    ],
    faultPresets: [
      { id: 'fan-in', label: 'Compare Fan-Out (Lateral Scan) vs Fan-In (Shared C2)', brokenEdgeIds: ['f1'], insight: 'High Fan-Out = 1 source touching 100s of internal targets; High Fan-In = multiple infected hosts all calling back to 1 rare new external IP!' },
    ],
  },

  // Ch 71 non-pilot
  'v4-c71-dnstun': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'DGA Beacon Domains (Many Random NXDOMAINs)',
    rightTitle: 'DNS Tunneling (Encoded Subdomain Data Exfil)',
    attackToggleLabel: 'Compare `xkjzq.biz` NXDOMAIN Flood vs `6f70..c2.evil.tld` TXT Tunnel',
    normalExplanation: 'Domain Generation Algorithms (DGA) rotate hundreds of short random domains daily until one resolves cleanly to current C2 IP.',
    attackExplanation: 'DNS Tunneling pounds ONE single C2 domain continuously with 50-char hex/base32 subdomains carrying stolen files + TXT command responses!',
    defaultLeftGauges: [
      { label: 'Bytes Exfiltrated Over Port 53 Payloads', normalPct: 10, attackPct: 95, limitNote: 'DGA = high NXDOMAIN count | Tunnel = long labels + large TXT replies!' },
    ],
  },

  // Ch 72
  'v4-c72-beacon': {
    primitive: 'slider-gauge',
    mode: 'beacon-jitter',
    sliderLabel: 'C2 Callback Jitter Variance',
    min: 0,
    max: 60,
    step: 10,
    defaultVal: 20,
    unit: '%',
    presets: [
      { label: 'Fixed 60s (0%)', value: 0, note: 'Sharp spike' },
      { label: 'Jittered +/-20%', value: 20, note: 'Cobalt Strike default' },
      { label: 'Human Traffic (55%)', value: 55, note: 'Irregular clicks' },
    ],
  },
  'v4-c72-exfil': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Typical User Browsing (~1:10 Up/Down)',
    rightTitle: 'Data Exfiltration (~10:1 Outbound Heavy)',
    attackToggleLabel: 'Simulate Overnight 4.2 GB Upload to Cloud / Rare IP',
    normalExplanation: 'Regular web/office users download much more data (web pages, video, updates) than they upload.',
    attackExplanation: 'EXFIL ALERT: Workstation uploads hundreds of MBs (`orig_bytes >> resp_bytes`) to a rare external host at 02:30 AM!',
    defaultLeftGauges: [
      { label: 'Outbound Upload vs Inbound Download Asymmetry', normalPct: 12, attackPct: 94, limitNote: 'Check `orig_bytes / resp_bytes` ratio + non-business hour transfer bursts!' },
    ],
  },

  // Ch 73 (Previously Missing!)
  'v4-c73-attr': {
    primitive: 'event-lanes',
    mode: 'attribution-chain',
    lanes: ['Firewall NAT Log (UTC)', 'DHCP Lease DB', 'AD Security Event 4624'],
    records: [
      { id: 'at1', lane: 'Firewall NAT Log (UTC)', time: '16:40:12Z', correlationKey: '10.20.4.88', suspicious: true, summary: 'Src 10.20.4.88:55102 -> PAT 198.51.100.5:41200 -> Evil C2', fields: { ip: '10.20.4.88' } },
      { id: 'at2', lane: 'DHCP Lease DB', time: '16:00:00Z', correlationKey: '10.20.4.88', suspicious: true, summary: '10.20.4.88 leased to MAC 3C:52:82:AA:11 (Laptop WIN-SOC-09)', fields: { mac: '3C:52' } },
      { id: 'at3', lane: 'AD Security Event 4624', time: '15:58:10Z', correlationKey: '10.20.4.88', suspicious: true, summary: 'User `rohit.verma` logged onto `WIN-SOC-09` cleanly (10.20.4.88)', fields: { user: 'rohit' } },
    ],
  },
  'v4-c73-gap': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Healthy Log Pipeline (Heartbeat Verified)',
    rightTitle: 'Silent Sensor Drop / Disconnected Forwarder',
    attackToggleLabel: 'Simulate Agent Crash -> SIEM Shows "0 Alerts"',
    normalExplanation: 'SOC monitors `capture_loss.log` & EPS heartbeats — silence is verified as true quiet.',
    attackExplanation: 'FALSE SECURITY BLIND SPOT: Zero alerts fired simply because Syslog/Forwarder stopped — SIEM pipeline health monitoring is mandatory!',
    defaultLeftGauges: [
      { label: 'False Sense of Safety During Log Loss', normalPct: 0, attackPct: 100, limitNote: 'Alert on MISSING host/firewall EPS drops immediately!' },
    ],
  },

  // Ch 74 non-pilot
  'v4-c74-hist': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'sf', name: 'conn_state = SF', bitsOrBytes: 'Normal Complete', value: 'SYN + Data + FIN', role: 'Normal established session opened & closed cleanly.' },
      { id: 's0', name: 'conn_state = S0', bitsOrBytes: 'Unanswered SYN', value: 'SYN Only (No Reply!)', role: 'Attempt seen, zero responder reply — massive S0 counts indicate Port Scans or Blocked C2 beacons!', securityNote: 'Filter `conn_state == S0` across external IPs to hunt down infected hosts failing to reach taken-down C2!' },
      { id: 'rej', name: 'conn_state = REJ', bitsOrBytes: 'Active Reject', value: 'SYN -> RST Reply', role: 'Target sent immediate RST — closed port or active firewall reject.' },
      { id: 'hist', name: 'history = ShADadFf', bitsOrBytes: 'Uppercase=Orig', value: 'S->h->A->D->a->d->F->f', role: 'Uppercase = Client/Originator sent SYN+ACK+Payload+FIN; lowercase = Server replied SYN-ACK+ACK+Data+FIN!' },
    ],
  },

  // Ch 75 (Previously Missing/Enhanced!)
  'v4-c75-cid': {
    primitive: 'event-lanes',
    mode: 'zeek-uid',
    lanes: ['Suricata eve.json (Alert)', 'Zeek conn.log / http.log'],
    records: [
      { id: 'cid1', lane: 'Suricata eve.json (Alert)', time: '09:30:02Z', correlationKey: 'cid:1:X9mZ+pQk...', suspicious: true, summary: 'ET MALWARE User-Agent | sid:2029001 | community_id=1:X9mZ+pQk...', fields: { cid: '1:X9' } },
      { id: 'cid2', lane: 'Zeek conn.log / http.log', time: '09:30:02Z', correlationKey: 'cid:1:X9mZ+pQk...', suspicious: true, summary: 'uid=C7pLk | Full bytes + URI + SHA256 | community_id=1:X9mZ+pQk...', fields: { cid: '1:X9' } },
    ],
  },
  'v4-c75-flowbits': {
    primitive: 'event-lanes',
    mode: 'flowbits',
    lanes: [],
    records: [],
    flowbitRules: [
      { id: 'r1', name: 'Rule 101: content:".pdf"; flowbits:set,pdf_seen; flowbits:noalert;', action: 'Silent Tag', description: 'Tracks that a PDF download occurred inside this stream WITHOUT drowning analysts in alerts.' },
      { id: 'r2', name: 'Rule 102: flowbits:isset,pdf_seen; content:"eval(";', action: 'High-Confidence Alert', description: 'Fires ONLY when `pdf_seen` state ALREADY exists AND suspicious payload runs in the same flow!' },
    ],
  },

  // Ch 76 non-pilot
  'v4-c76-cim': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'cim-map',
        label: 'Normalize 3 Firewall Vendors -> Common CIM Schema',
        query: 'Translate vendor-specific logs into unified `src_ip`, `dest_port`, `action`',
        insight: 'Normalization lets ONE single Sigma/SPL rule hunt across Palo Alto, Fortinet, and Windows Defender identically without rewriting 50 vendor aliases!',
        columns: ['Vendor Field', 'Unified CIM Field', 'Normalized Value', 'Rule Ready?'],
        rows: [
          { cells: ['srcip (FortiGate)', 'src_ip', '10.10.5.42', 'MATCH'], status: 'hit' },
          { cells: ['SourceAddress (WinFW)', 'src_ip', '10.10.5.42', 'MATCH'], status: 'hit' },
          { cells: ['id.orig_h (Zeek)', 'src_ip', '10.10.5.42', 'MATCH'], status: 'hit' },
        ],
      },
    ],
  },

  // Ch 77 (Previously Missing!)
  'v4-c77-sigma': {
    primitive: 'event-lanes',
    mode: 'spl-pipeline',
    lanes: [],
    records: [],
    splStages: [
      { pipe: '1. Hypothesis: Catch Encoded PowerShell Network Download', rowsOut: 1, preview: ['selection: Image|endswith: \\powershell.exe | CommandLine|contains: DownloadString'], note: 'Vendor-neutral YAML (`Sigma Rule`) defines behavioral logic cleanly.' },
      { pipe: '2. ATT&CK T1059.001 + T1105 Mapping -> SIEM Query Transpile', rowsOut: 3, preview: ['Transpiled to Splunk / Elastic / Sentinel identically via pySigma!'], note: 'Write once in Sigma, deploy cleanly to ANY SIEM without lock-in.' },
    ],
  },
  'v4-c77-pr': {
    primitive: 'slider-gauge',
    mode: 'perf-budget',
    sliderLabel: 'Sigma Filter Specificity',
    min: 10,
    max: 90,
    step: 10,
    defaultVal: 60,
    unit: '%',
    presets: [{ label: 'Broad Recall (20%)', value: 20, note: 'Catches everything + noise' }, { label: 'Balanced Detection (60%)', value: 60, note: 'Verified FP whitelist' }, { label: 'Narrow Precision (90%)', value: 90, note: 'Exact IOC only' }],
    bands: [
      { maxVal: 35, tone: 'warn', summary: 'High Recall / Low Precision: Catches every variant PLUS hundreds of benign IT admin scripts daily!', metrics: [{ label: 'Problem', value: 'SOC Burnout (False Positives)' }] },
      { maxVal: 75, tone: 'good', summary: 'Tuned Detection-as-Code: Excludes signed deployment servers cleanly while preserving behavioral catch rates.', metrics: [{ label: 'Quality', value: 'Actionable High-Confidence Alerts' }] },
      { maxVal: 95, tone: 'bad', summary: 'Brittle High Precision: Hardcoded to 1 static filename/IP — attacker evades simply by renaming `payload.exe`!', metrics: [{ label: 'Risk', value: 'Zero Coverage on Variant B' }] },
    ],
  },

  // Ch 78 (Previously Missing!)
  'v4-c78-carve': {
    primitive: 'event-lanes',
    mode: 'spl-pipeline',
    lanes: [],
    records: [],
    splStages: [
      { pipe: '1. Slice & Hash Original PCAP (`sha256sum evidence.pcap > chain.txt`)', rowsOut: 1, preview: ['sha256: 3a7b...9c10 | Stored Read-Only Copy Before Analysis!'], note: 'Golden Rule: NEVER run tools on the sole original evidence file — verify SHA-256 chain of custody first.' },
      { pipe: '2. Carve Payload + Check File Magic Bytes (`file`, `xxd`, `tshark --export-objects`)', rowsOut: 2, preview: ['Magic Header: `4D 5A` (MZ -> Real Windows PE EXE disguised as `.jpg`!)'], note: 'Verify real Magic Bytes, not spoofed file extensions!' },
    ],
  },
  'v4-c78-vol': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '10.0.50.14', dstPort: '443' },
    testPackets: [{ label: 'Collect Fastest-Vanishing Evidence First!', pkt: { proto: 'TCP', src: '10.0.50.14', dstPort: '443' } }],
    rules: [
      { id: 'VOL1', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: 'ANY', note: '1. Live RAM, Active Sockets, Conntrack & ARP Cache (Seconds/Minutes!)' },
      { id: 'VOL2', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: 'ANY', note: '2. Rolling Ring-Buffer PCAP & Volatile Switch CAM' },
      { id: 'VOL3', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: 'ANY', note: '3. Local Disk Images & Archived SIEM Logs (Weeks/Months)' },
    ],
  },

  // Ch 79 (Previously Missing!)
  'v4-c79-kc': {
    primitive: 'event-lanes',
    mode: 'attribution-chain',
    lanes: ['Recon & Phish', 'Beacon & Pivot', 'Exfiltration & Contain'],
    records: [
      { id: 'kc1', lane: 'Recon & Phish', time: 'T+00m', correlationKey: 'inc-2026-09', suspicious: true, summary: 'Email Phish Doc -> HTTP GET /stage1.bin (Initial Dwell Starts)', fields: { phase: '1' } },
      { id: 'kc2', lane: 'Beacon & Pivot', time: 'T+18m', correlationKey: 'inc-2026-09', suspicious: true, summary: 'Periodic TLS Beacon (JA3 anomaly) -> Lateral SMB 445 -> DC', fields: { phase: '2' } },
      { id: 'kc3', lane: 'Exfiltration & Contain', time: 'T+42m', correlationKey: 'inc-2026-09', suspicious: true, summary: '600MB upload -> SOC Containment (`isolate host + revoke tokens`)!', fields: { phase: '3' } },
    ],
  },

  // Ch 80 (Previously Missing!)
  'v4-c80-hsts': {
    primitive: 'sequence-ladder',
    actors: ['Victim Browser', 'MitM Attacker', 'Bank HTTPS Server'],
    messages: [
      { stepNo: 1, from: 'Victim Browser', to: 'MitM Attacker', label: 'Typed `bank.com` -> Initial Plain HTTP Port 80!', detail: 'Without HSTS, Attacker intercepts initial HTTP redirect & downgrades session via SSLstrip!', insight: 'HSTS + Browser Preload List forces browser directly to HTTPS :443 BEFORE sending even the first byte!', tone: 'red' },
      { stepNo: 2, from: 'Victim Browser', to: 'Bank HTTPS Server', label: 'With HSTS Preload: Hard-Locked HTTPS :443 Directly!', detail: 'Zero plain-HTTP window; browser refuses invalid click-through warnings.', insight: 'Strict-Transport-Security (`max-age=31536000; includeSubDomains; preload`) stops SSLstrip cold.', tone: 'green' },
    ],
  },
  'v4-c80-cors': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Strict Origin Allowlist + SOP',
    rightTitle: 'Wildcard / Reflected Origin + `Allow-Credentials: true`!',
    attackToggleLabel: 'Send `Origin: https://evil.tld` & Observe Cross-Origin Reflection',
    defenseToggleLabel: 'Validate Explicit Trusted Origin Allowlist Strictly',
    normalExplanation: 'Same-Origin Policy lets browser read responses ONLY from matching Scheme + Host + Port unless strict CORS explicitly permits.',
    attackExplanation: 'CRITICAL CORS LEAK: Server blindly copies `Origin: evil.tld` into `Access-Control-Allow-Origin` WITH `Allow-Credentials: true` -> Evil site steals victim API secrets!',
    defenseExplanation: 'SAFE CORS: Explicit exact-domain allowlist rejects unknown Origins.',
    defaultLeftGauges: [
      { label: 'Cross-Site Authenticated Data Exposure', normalPct: 0, attackPct: 100, limitNote: 'NEVER reflect arbitrary `Origin` headers dynamically!' },
    ],
  },

  // Ch 81
  'v4-c81-ssrf': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Protected URL Fetcher (Domain Allowlist)',
    rightTitle: 'SSRF Pivot Into `127.0.0.1` / `169.254.169.254`',
    attackToggleLabel: 'Submit `url=http://127.0.0.1:8080/internal-admin`',
    defenseToggleLabel: 'Block RFC1918 / Loopback / Link-Local After DNS Resolve',
    normalExplanation: 'Allowlisted webhook targets prevent server from dialing private internal infrastructure.',
    attackExplanation: 'SSRF BYPASS: App backend sits INSIDE firewall -> attacker tricks server into reading internal admin APIs or cloud IMDS keys!',
    defenseExplanation: 'SAFE SSRF DEFENSE: Resolve IP cleanly, reject loopback/RFC1918/169.254.x.x BEFORE opening TCP socket & disable HTTP redirects!',
    defaultLeftGauges: [
      { label: 'Internal Non-Routable Asset Exposure via SSRF', normalPct: 0, attackPct: 100, limitNote: 'Remember DNS Rebinding bypasses pre-connect string filters!' },
    ],
  },
  'v4-c81-smug': {
    primitive: 'split-compare',
    mode: 'parser-desync',
    leftTitle: 'Front-End Reverse Proxy (Reads Content-Length)',
    rightTitle: 'Back-End App Server (Reads Transfer-Encoding)',
    attackToggleLabel: 'Send Both `Content-Length: 13` AND `Transfer-Encoding: chunked`',
    defenseToggleLabel: 'Reject Ambiguous Headers + Speak Pure HTTP/2 Upstream',
    normalExplanation: 'Both tiers agree on exact request boundaries cleanly.',
    attackExplanation: 'CL.TE SMUGGLING: Proxy sees full 13B `0\\r\\n\\r\\nG` as 1 request, while Back-End stops at `0` chunk -> `G` poisons the VERY NEXT victim user\'s request!',
    defenseExplanation: 'HTTP/2 binary stream framing eliminates ambiguous CRLF length parsing.',
    parserRawBlock: 'POST / HTTP/1.1\nContent-Length: 13\nTransfer-Encoding: chunked\n\n0\n\nSMUGGLED ',
    frontendParse: ['Reads 13 bytes -> forwards whole buffer on pooled backend TCP connection'],
    backendParse: ['Stops at chunk `0` -> leaves `SMUGGLED ` sitting in queue to hijack next user!'],
    defaultLeftGauges: [],
  },
  'v4-c81-jwt': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'hdr', name: 'Header (Base64URL)', bitsOrBytes: 'Part 1', value: '{"alg":"HS256","typ":"JWT"}', role: 'Declares signing algorithm — NEVER accept `"alg": "none"`!' },
      { id: 'pay', name: 'Payload Claims (Readable!!)', bitsOrBytes: 'Part 2 (NOT Encrypted!)', value: '{"sub":"user1","role":"user"}', role: 'Base64 ONLY — anyone can read it! Backend MUST check signature before trusting claims.', securityNote: 'Also check Object-Level Ownership (BOLA / IDOR) when changing `?id=101 -> 102`!' },
      { id: 'sig', name: 'Signature (HMAC / RSA)', bitsOrBytes: 'Part 3', value: 'Verifies Integrity', role: 'Detects tampering if someone edits `"role":"admin"` without server secret key.' },
    ],
  },

  // Ch 82
  'v4-c82-ja3': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'ver', name: 'TLS ClientHello Version', bitsOrBytes: 'Cleartext Field 1', value: '771 (TLS 1.2/1.3 Compat)', role: 'Sent BEFORE encryption begins — JA3 concatenates 5 cleartext handshake traits!' },
      { id: 'ciph', name: 'Cipher Suite List & Order', bitsOrBytes: 'Cleartext Field 2', value: '4865-4866-49195...', role: 'Chrome, curl, Cobalt Strike, and Sliver C2 order ciphers distinctly! (JA4 improves GREASE resistance.)' },
      { id: 'ext', name: 'Extensions + Elliptic Curves', bitsOrBytes: 'Cleartext Field 3', value: 'SNI, ALPN, key_share', role: 'Even with full HTTPS TLS encryption, JA3/JA4 matches malware TLS stacks cleanly!', securityNote: 'Correlate rare JA3 hashes with unknown destination ASN / beaconing jitter.' },
    ],
  },
  'v4-c82-ech': {
    primitive: 'sequence-ladder',
    actors: ['Client Browser', 'Firewall / Passive IDS', 'Cloudflare / Origin'],
    supportsObserverToggle: true,
    messages: [
      { stepNo: 1, from: 'Client Browser', to: 'Cloudflare / Origin', label: 'Standard TLS SNI vs Encrypted Client Hello (ECH)', detail: 'Standard TLS leaks real destination `bank.example.com` in cleartext SNI; ECH encrypts real inner ClientHello inside an outer CDN wrapper!', insight: 'With ECH/DoH/QUIC adopted widely, SOC monitoring relies more heavily on EDR host telemetry, proxy CA policies & NetFlow behavioral signals!', observerView: 'ECH ON -> Observer sees ONLY `cloudflare-ech.com` outer SNI (True domain hidden!)', tone: 'blue' },
      { stepNo: 2, from: 'Cloudflare / Origin', to: 'Client Browser', label: 'Origin Decrypts Inner ECH Keys -> Serves Target Site', detail: 'Target CDN unpacks inner ClientHello seamlessly for the browser.', insight: 'Enterprise proxies may disable or inspect ECH policy cleanly via managed browser policies.', tone: 'green' },
    ],
  },
  'v4-c82-ra': {
    primitive: 'link-fail-graph',
    mode: 'bgp-hijack',
    srcNodeId: 'win',
    dstNodeId: 'gw',
    nodes: [
      { id: 'win', label: 'Dual-Stack Host', sublabel: 'Windows Prefers IPv6!', x: 95, y: 120, role: 'pc' },
      { id: 'gw', label: 'Legit IPv4 Router', sublabel: 'No IPv6 Configured!', x: 480, y: 65, role: 'router' },
      { id: 'evil6', label: 'Attacker Rogue RA (`mitm6`)', sublabel: 'Assigns IPv6 DNS + GW!', x: 480, y: 185, role: 'attacker' },
    ],
    edges: [
      { id: 'ok', from: 'win', to: 'gw', cost: 2, label: 'IPv4 Only Network' },
      { id: 'ra', from: 'win', to: 'evil6', cost: 1, label: 'Rogue ICMPv6 RA (FF02::1)!' },
    ],
    faultPresets: [
      { id: 'ra-atk', label: 'Rogue IPv6 RA + DHCPv6 Takeover on IPv4-Only LAN', brokenEdgeIds: ['ok'], hijackBanner: 'IPv6 MITM DNS HIJACK', insight: 'Even on an IPv4-only corporate LAN, Windows keeps IPv6 enabled and trusts rogue ICMPv6 Router Advertisements unless RA Guard is enforced on access switches!', blockedOrDropped: true },
    ],
  },
};
