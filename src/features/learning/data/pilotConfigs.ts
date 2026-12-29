import type { TopicWidgetConfig } from '../../../types/learning';

export const PILOT_TOPIC_WIDGETS: Record<string, TopicWidgetConfig> = {
  // Pilot 1: Ch 10 CIDR Boundary & Bitwise AND
  'v1-c10-cidr': {
    primitive: 'bit-strip',
    mode: 'cidr-and',
    defaultIp: '192.168.10.67',
    defaultCidr: 26,
    predictGate: {
      id: 'pilot-cidr-01',
      prompt: 'With 192.168.10.67/26 (mask 255.255.255.192), which subnet block does .67 belong to?',
      options: [
        '192.168.10.0/26 (Range .1–.62)',
        '192.168.10.64/26 (Range .65–.126)',
        '192.168.10.128/26 (Range .129–.190)',
        '192.168.10.67/26 is the Broadcast IP',
      ],
      correctIndex: 1,
      why: 'Block size at /26 is 256 - 192 = 64. Multiples are .0, .64, .128, .192 -> .67 falls inside 192.168.10.64/26 (.65 to .126 usable, .127 broadcast).',
      conceptTag: 'cidr-subnetting',
    },
  },

  // Pilot 2: Ch 10 VLSM Allocation Board
  'v1-c10-vlsm': {
    primitive: 'bit-strip',
    mode: 'vlsm-bin',
    vlsmParentCidr: '192.168.10.0',
    vlsmRequirements: [
      { label: 'Sales Floor', hosts: 60 },
      { label: 'Engineering', hosts: 28 },
      { label: 'Mgmt LAN', hosts: 12 },
      { label: 'WAN P2P', hosts: 2 },
    ],
    predictGate: {
      id: 'pilot-vlsm-02',
      prompt: 'Why must VLSM allocate the 60-host Sales subnet BEFORE assigning the 2-host WAN link?',
      options: [
        'Routers only read subnets alphabetically',
        'Smaller blocks align strictly inside unused spaces without fracturing large aligned power-of-2 boundaries',
        'WAN links cannot use prefixes longer than /24',
        'Largest subnets must always start at .255',
      ],
      correctIndex: 1,
      why: 'Allocating small /30 blocks at .0 breaks the contiguous .0–.127 half needed for large /25 or /26 blocks. Always assign largest host requirements first!',
      conceptTag: 'vlsm-order',
    },
  },

  // Pilot 3: Ch 7 Switch CAM Table Learning
  'v1-c7-cam': {
    primitive: 'table-walker',
    mode: 'switch-cam',
    predictGate: {
      id: 'pilot-cam-03',
      prompt: 'Switch receives Frame 1 from PC-A (Src MAC AA:11, Dst MAC BB:22). When CAM is empty, how does the switch build its table?',
      options: [
        'It learns BB:22 from Destination MAC first',
        'It learns AA:11 -> ingress port Fa0/1 from Source MAC, then floods because Dst BB:22 is unknown',
        'It drops the frame immediately until ARP completes',
        'It forwards to Router only',
      ],
      correctIndex: 1,
      why: 'Switches ALWAYS learn from the SOURCE MAC of incoming frames and make forwarding/flooding decisions using DESTINATION MAC!',
      conceptTag: 'switch-cam-learning',
    },
  },

  // Pilot 4: Ch 3 OSI Encapsulation / Decapsulation Onion
  'v1-c3-encap': {
    primitive: 'byte-map',
    mode: 'encapsulation-onion',
    fields: [],
    predictGate: {
      id: 'pilot-encap-04',
      prompt: 'When your packet traverses 2 intermediate Layer-3 routers on the Internet, which headers get replaced at every router?',
      options: [
        'TCP ports and HTTP Host header',
        'L2 Ethernet Src/Dst MAC addresses (plus L3 TTL decrements by 1)',
        'End-to-end Server IP address',
        'Nothing changes until reaching the destination server',
      ],
      correctIndex: 1,
      why: 'L2 MAC has local link scope only — every router strips the incoming L2 frame, decrements TTL, and builds a new L2 frame for the next hop.',
      conceptTag: 'encapsulation-l2-l3',
    },
  },

  // Pilot 5: Ch 13 MTU & IPv4 Fragmentation
  'v1-c13-mtu': {
    primitive: 'byte-map',
    mode: 'mtu-fragment',
    fields: [],
    mtuDefault: 1400,
    payloadDefault: 3000,
    dfDefault: false,
    predictGate: {
      id: 'pilot-mtu-05',
      prompt: 'A 3000-byte UDP payload hits a tunnel with MTU 1400B and DF=1 (Don\'t Fragment) set, while ICMP is blocked. What happens?',
      options: [
        'Router splits it anyway ignoring DF=1',
        'Silent PMTUD Black Hole — packet drops and sender never gets ICMP "Frag Needed"',
        'IPv6 routers reassemble it automatically',
        'TCP shrinks MTU to 64 bytes',
      ],
      correctIndex: 1,
      why: 'With DF=1, routers refuse to fragment and return ICMP Type 3 Code 4. Blocking that ICMP silently freezes large transfers (PMTUD Black Hole).',
      conceptTag: 'mtu-pmtud',
    },
  },

  // Pilot 6: Ch 15 TCP 3-Way Handshake
  'v1-c15-hs': {
    primitive: 'sequence-ladder',
    actors: ['Client', 'Server'],
    supportsDrop: true,
    messages: [
      {
        stepNo: 1,
        from: 'Client',
        to: 'Server',
        label: 'SYN (Seq = 1000)',
        meta: 'Flags: [SYN] | Win=65535 | MSS=1460',
        detail: 'Client picks random Initial Sequence Number (ISN = 1000) to open connection.',
        insight: 'SYN consumes 1 virtual sequence byte even with 0 payload bytes, so Server must reply with Ack = 1001.',
        tone: 'blue',
        actorStates: { Client: 'SYN_SENT', Server: 'LISTEN' },
        droppable: true,
        dropOutcome: 'Initial SYN dropped — Client waits ~1s, doubles RTO (1s -> 2s -> 4s), and retries SYN.',
      },
      {
        stepNo: 2,
        from: 'Server',
        to: 'Client',
        label: 'SYN-ACK (Seq=5000, Ack=1001)',
        meta: 'Flags: [SYN, ACK] | Confirms Client ISN+1',
        detail: 'Server acknowledges Client 1000 (+1 = 1001) and sends its own random ISN = 5000.',
        insight: 'Server is now half-open (SYN_RCVD) holding a slot in its SYN backlog until the final ACK returns.',
        tone: 'amber',
        actorStates: { Client: 'SYN_SENT', Server: 'SYN_RCVD' },
        droppable: true,
        dropOutcome: 'SYN-ACK lost — Server holds SYN_RCVD and retries SYN-ACK; flooding this step causes SYN Flood!',
      },
      {
        stepNo: 3,
        from: 'Client',
        to: 'Server',
        label: 'ACK (Seq=1001, Ack=5001)',
        meta: 'Flags: [ACK] | Both sides ESTABLISHED',
        detail: 'Client acknowledges Server ISN+1 (5001). Application TLS / HTTP bytes start immediately.',
        insight: 'Both sequence streams are now synchronized — Client next byte is 1001, Server expects 1001.',
        tone: 'green',
        actorStates: { Client: 'ESTABLISHED', Server: 'ESTABLISHED' },
      },
    ],
    predictGate: {
      id: 'pilot-tcp-hs-06',
      prompt: 'Client sends SYN with Seq = 4000, Server picks ISN = 9000. What exact numbers appear in Server\'s SYN-ACK?',
      options: [
        'Seq = 4000, Ack = 9000',
        'Seq = 9000, Ack = 4001',
        'Seq = 9001, Ack = 4000',
        'Seq = 1, Ack = 4000',
      ],
      correctIndex: 1,
      why: 'Server advertises its own ISN (Seq=9000) and acknowledges Client SYN (+1 virtual byte = Ack 4001).',
      conceptTag: 'tcp-seq-ack',
    },
  },

  // Pilot 7: Ch 16 TCP Congestion Control cwnd Sawtooth
  'v1-c16-cwnd': {
    primitive: 'state-machine',
    mode: 'cwnd-sawtooth',
    initialCwnd: 2,
    ssthresh: 16,
    predictGate: {
      id: 'pilot-cwnd-07',
      prompt: 'During TCP Slow Start (cwnd=8, ssthresh=16), if all segments succeed cleanly, what becomes cwnd after 1 RTT?',
      options: [
        '9 (increases by 1 only)',
        '16 (doubles exponentially per RTT while below ssthresh)',
        '4 (halved automatically)',
        'Stays 8 until connection closes',
      ],
      correctIndex: 1,
      why: 'In Slow Start (cwnd < ssthresh), every ACK grows cwnd by 1 MSS, effectively DOUBLING window per RTT until reaching ssthresh.',
      conceptTag: 'tcp-cwnd-slowstart',
    },
  },

  // Pilot 8: Ch 18 Routing Longest Prefix Match
  'v1-c18-lpm': {
    primitive: 'table-walker',
    mode: 'routing-lpm',
    testIps: ['10.1.1.5', '10.1.1.25', '10.1.9.10', '8.8.8.8'],
    routes: [
      { prefix: '0.0.0.0/0', maskBits: 0, networkInt: 0, nextHop: 'ISP-GW 203.0.113.1', iface: 'eth0', protocol: 'Static' },
      { prefix: '10.1.0.0/16', maskBits: 16, networkInt: 0, nextHop: 'Core-R2 172.16.0.2', iface: 'eth1', protocol: 'OSPF' },
      { prefix: '10.1.1.0/24', maskBits: 24, networkInt: 0, nextHop: 'Branch-R3 172.16.1.3', iface: 'eth2', protocol: 'OSPF' },
      { prefix: '10.1.1.0/28', maskBits: 28, networkInt: 0, nextHop: 'Finance-R4 172.16.2.4', iface: 'eth3', protocol: 'Static' },
    ],
    predictGate: {
      id: 'pilot-lpm-08',
      prompt: 'For destination IP 10.1.1.5, all 4 routes above match. Which one does the router pick?',
      options: [
        '10.1.0.0/16 because OSPF has lower metric',
        '0.0.0.0/0 default route because it matches everything first',
        '10.1.1.0/28 because 28 matching bits is the Longest (most specific) Prefix!',
        'Router load-balances across all 4 routes',
      ],
      correctIndex: 2,
      why: 'Administrative Distance & Metrics only break ties between identical prefix lengths. /28 matches 28 bits vs /24, /16, /0 — Longest Prefix Match ALWAYS wins!',
      conceptTag: 'routing-lpm',
    },
  },

  // Pilot 9: Ch 43 Ordered ACL Top-Down Evaluation
  'v2-c43-acl': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '10.0.50.14', dstPort: '22' },
    rules: [
      { id: 'R1', action: 'DENY', proto: 'TCP', src: '10.0.50.0/24', dstPort: '22', note: 'Block Guest SSH' },
      { id: 'R2', action: 'ALLOW', proto: 'TCP', src: 'ANY', dstPort: '443', note: 'Allow Web HTTPS' },
      { id: 'R3', action: 'ALLOW', proto: 'TCP', src: '192.168.10.0/24', dstPort: '22', note: 'Admin SSH' },
      { id: 'R4', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: 'ANY', note: 'Broad Allow Trap' },
    ],
    predictGate: {
      id: 'pilot-acl-09',
      prompt: 'Suppose an engineer accidentally puts Rule R4 ("ALLOW ANY") at #1 above R1 ("DENY Guest SSH"). What happens to Guest SSH?',
      options: [
        'DENY still wins because Deny always beats Allow',
        'ALLOW wins — top-down first match stops at #1 and R1 is permanently SHADOWED!',
        'Implicit Deny drops it at the end',
        'Firewall checks both rules and takes average',
      ],
      correctIndex: 1,
      why: 'ACLs evaluate strictly TOP-DOWN and STOP at the very first matching line. Placing broad rules at the top shadows specific rules below them.',
      conceptTag: 'acl-rule-order',
    },
  },

  // Pilot 10: Ch 53 Cloud Stateful SG vs Stateless NACL
  'v3-c53-sg': {
    primitive: 'rule-funnel',
    mode: 'sg-vs-nacl',
    naclReturnRulePresent: false,
    predictGate: {
      id: 'pilot-sg-nacl-10',
      prompt: 'Inbound TCP 443 is ALLOWED on both Security Group and NACL, but Outbound Ephemeral (1024–65535) was deleted from NACL. Result?',
      options: [
        'Both block incoming request immediately',
        'Security Group passes return reply; Stateless NACL drops the return SYN-ACK so client times out!',
        'Both pass automatically because TCP is stateful',
        'HTTPS uses port 443 outbound too',
      ],
      correctIndex: 1,
      why: 'AWS Security Groups are stateful (automatically track & allow return flows). Network ACLs are stateless — outbound rules MUST explicitly allow ephemeral return ports!',
      conceptTag: 'cloud-sg-nacl',
    },
  },

  // Pilot 11: Ch 71 DNS Tunneling & Entropy Meter
  'v4-c71-entropy': {
    primitive: 'slider-gauge',
    mode: 'dns-entropy',
    sliderLabel: 'Subdomain Entropy',
    min: 2.0,
    max: 5.0,
    step: 0.2,
    defaultVal: 2.6,
    unit: ' bits',
    presets: [
      { label: 'Normal Site (2.6)', value: 2.6, note: 'Readable domain' },
      { label: 'DGA Beacon (3.6)', value: 3.6, note: 'Random letters + NXDOMAIN' },
      { label: 'Hex C2 Tunnel (4.6)', value: 4.6, note: 'Long encoded chunks' },
    ],
    predictGate: {
      id: 'pilot-dnstun-11',
      prompt: 'Which Zeek dns.log signature separates true DNS Tunneling from benign CDN hash subdomains?',
      options: [
        'Port 53 UDP only',
        'Sustained high-entropy long labels + large TXT replies all hammering ONE parent domain',
        'A single NXDOMAIN failure',
        'DNS lookup returning 127.0.0.1',
      ],
      correctIndex: 1,
      why: 'Benign CDNs/SPF checks trigger sporadic long lookups across vendor domains; DNS Tunneling continuously encodes bidirectionally against one domain via large TXT/NULL/A queries.',
      conceptTag: 'dns-tunneling',
    },
  },

  // Pilot 12: Ch 67 SYN Flood vs Slowloris Exhaustion
  'v4-c67-ddos': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Healthy Web Server',
    rightTitle: 'Target Under SYN / Slowloris Stress',
    attackToggleLabel: 'Simulate Attack Pressure',
    defenseToggleLabel: 'Enable SYN Cookies & Short Header Timeout',
    normalExplanation: 'Healthy baseline: SYN backlog clears in ~20ms as final ACK arrives; HTTP worker slots close promptly after response.',
    attackExplanation: 'EXHAUSTION: Spoofed SYNs choke the kernel half-open SYN_RCVD backlog while incomplete slow HTTP headers lock app worker threads!',
    defenseExplanation: 'DEFENSE ACTIVE: SYN Cookies verify clients cryptographically WITHOUT storing half-open state, while strict timeouts reclaim idle HTTP threads.',
    defaultLeftGauges: [
      { label: 'Kernel Half-Open SYN Backlog (L4)', normalPct: 8, attackPct: 100, limitNote: 'Exhausted by SYN Flood (no final ACK)' },
      { label: 'App Worker Connection Slots (L7)', normalPct: 18, attackPct: 96, limitNote: 'Exhausted by Slowloris (unfinished HTTP headers)' },
      { label: 'NIC Wire Saturation', normalPct: 15, attackPct: 32, limitNote: 'Notice both succeed with LOW bandwidth!' },
    ],
    predictGate: {
      id: 'pilot-dos-12',
      prompt: 'An attacker runs Slowloris at only 2 Mbps while Nginx stops serving users. Which resource ran out?',
      options: [
        'ISP fiber bandwidth pipe',
        'Application-layer concurrent HTTP connection/worker slots held open by partial headers',
        'DNS cache TTL entries',
        'Router MAC CAM table',
      ],
      correctIndex: 1,
      why: 'Slowloris completes the TCP 3-way handshake normally and then drips incomplete HTTP headers slowly to starve L7 worker slots at tiny bandwidth.',
      conceptTag: 'synflood-vs-slowloris',
    },
  },

  // Pilot 13: Ch 74 Zeek UID Pivot Explorer
  'v4-c74-uid': {
    primitive: 'event-lanes',
    mode: 'zeek-uid',
    lanes: ['conn.log', 'dns.log', 'http.log', 'files.log'],
    records: [
      {
        id: 'z1',
        lane: 'conn.log',
        time: '14:02:11.04',
        correlationKey: 'C9kLx291aQ',
        suspicious: true,
        summary: '10.10.5.42 -> 198.51.100.88:8080 | conn_state=SF | hist=ShADadFf',
        fields: { uid: 'C9kLx291aQ', proto: 'tcp' },
      },
      {
        id: 'z2',
        lane: 'conn.log',
        time: '14:02:09.10',
        correlationKey: 'C1mBv772zP',
        summary: '10.10.5.12 -> 1.1.1.1:443 | conn_state=SF | Benign DoH lookup',
        fields: { uid: 'C1mBv772zP', proto: 'tcp' },
      },
      {
        id: 'z3',
        lane: 'dns.log',
        time: '14:02:10.91',
        correlationKey: 'C9kLx291aQ',
        suspicious: true,
        summary: 'Query: stage.c2-drop.invalid -> 198.51.100.88 (linked before TCP flow)',
        fields: { uid: 'C9kLx291aQ', qtype: 'A' },
      },
      {
        id: 'z4',
        lane: 'dns.log',
        time: '14:02:08.50',
        correlationKey: 'C1mBv772zP',
        summary: 'Query: connectivity-check.ubuntu.com -> 185.125.190.20',
        fields: { uid: 'C1mBv772zP', qtype: 'A' },
      },
      {
        id: 'z5',
        lane: 'http.log',
        time: '14:02:11.20',
        correlationKey: 'C9kLx291aQ',
        suspicious: true,
        summary: 'GET /update/payload.bin | UA=curl/7.88 | status=200',
        fields: { uid: 'C9kLx291aQ', method: 'GET' },
      },
      {
        id: 'z6',
        lane: 'files.log',
        time: '14:02:11.88',
        correlationKey: 'C9kLx291aQ',
        suspicious: true,
        summary: 'sha256=8f4c...e912 | mime=application/x-dosexec (PE Executable!)',
        fields: { uid: 'C9kLx291aQ', fuid: 'F4xPq1' },
      },
    ],
    predictGate: {
      id: 'pilot-zeek-13',
      prompt: 'While triaging a suspicious PE hash in Zeek files.log, what single field pivots directly to the HTTP URI & raw TCP byte count?',
      options: [
        'Destination MAC address',
        'Zeek connection `uid` (plus `conn_uids` reference linking conn/http/files)',
        'User-Agent string alone',
        'Source ephemeral port (overlaps later)',
      ],
      correctIndex: 1,
      why: 'Ephemeral ports get reused every few minutes; Zeek assigns a unique per-connection `uid` linking conn.log, http.log, ssl.log, and files.log together cleanly.',
      conceptTag: 'zeek-uid-pivot',
    },
  },

  // Pilot 14: Ch 76 Splunk SPL Pipe Stepper
  'v4-c76-spl': {
    primitive: 'event-lanes',
    mode: 'spl-pipeline',
    lanes: [],
    records: [],
    splStages: [
      {
        pipe: 'index=zeek sourcetype=zeek:conn | search dst_port=445',
        rowsOut: 124500,
        preview: [
          'src=10.10.5.12 dst=10.10.20.4 port=445 bytes=18400',
          'src=10.10.5.12 dst=10.10.20.8 port=445 bytes=18400',
          'src=10.10.8.90 dst=10.10.20.4 port=445 bytes=42000',
        ],
        note: 'Stage 1 loads 124,500 raw East-West SMB connection events.',
      },
      {
        pipe: '... | stats dc(dst_ip) AS targets, sum(bytes) AS total BY src_ip',
        rowsOut: 14,
        preview: [
          'src=10.10.5.12 | targets=48 | total=892,000B  <-- Fast & Complete!',
          'src=10.10.8.90 | targets=2  | total=112,000B',
        ],
        note: 'GOOD: `stats` runs map-reduce cleanly across ALL 124,500 rows with zero truncation or subsearch limits!',
      },
      {
        pipe: '... | join type=inner src_ip [search index=auth | head 50000]',
        rowsOut: 4,
        preview: [
          'src=10.10.8.90 | matched=4 rows ONLY',
          'WARNING: 10.10.5.12 MISSING — Subsearch hit 50,000-row cap & dropped attacker!',
        ],
        note: 'TRAP: Scheduled correlation rules using `join` hit Splunk\'s 50,000 subsearch cap silently, causing missed attacker alerts!',
      },
    ],
    predictGate: {
      id: 'pilot-splunk-14',
      prompt: 'Why should scheduled SOC correlation searches use `stats` across multiple indexes instead of `join`?',
      options: [
        '`join` stops working on Windows logs',
        '`join` enforces a default 50,000 subsearch row limit & 60s timeout — silently dropping matching events!',
        '`stats` automatically installs firewall blocks',
        '`join` cannot read IP addresses',
      ],
      correctIndex: 1,
      why: 'Splunk subsearches inside `join` truncate silently at 50k rows / 60s. Multi-index `OR` + `stats values(...) by key` is faster and never misses events.',
      conceptTag: 'splunk-stats-vs-join',
    },
  },
};
