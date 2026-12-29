import type { TopicWidgetConfig } from '../../../types/learning';

export const VOL3_WIDGETS: Record<string, TopicWidgetConfig> = {
  // Ch 47
  'v3-c47-url': {
    primitive: 'split-compare',
    mode: 'parser-desync',
    leftTitle: 'Raw Attacker URI Sent',
    rightTitle: 'Back-End Normalized Path',
    attackToggleLabel: 'Send `/public/%2e%2e/admin/secrets` Double-Encoded',
    defenseToggleLabel: 'Normalize ONCE Before Security Rule Evaluation',
    normalExplanation: 'Normal clean request `/public/index.html` matches public path rules on both Proxy and Origin.',
    attackExplanation: 'Evasion risk: Proxy permits `%2e%2e` literally as `/public/...`, then Back-End URL-decodes -> resolves up to `/admin/secrets`!',
    defenseExplanation: 'Canonicalizing & validating normalized paths cleanly before ACL checks stops traversal.',
    parserRawBlock: 'GET /static/%252e%252e/admin/config HTTP/1.1\nHost: app.example.com',
    frontendParse: ['Matches prefix `/static/*` -> PERMITTED!'],
    backendParse: ['Decodes %25 -> %2e%2e -> `../` -> Serves `/admin/config`!'],
    defaultLeftGauges: [],
  },
  'v3-c47-h3': {
    primitive: 'sequence-ladder',
    actors: ['Browser', 'CDN Edge (443)'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'Browser', to: 'CDN Edge (443)', label: 'HTTP/1.1 vs HTTP/2 Multiplexing (TCP 443)', detail: 'HTTP/2 pipelines streams over 1 TCP connection — dropping 1 TCP segment still freezes ALL streams (TCP Head-of-Line)!', insight: 'Notice HTTP/1.1 & HTTP/2 BOTH suffer TCP packet-loss blocking!', tone: 'amber', droppable: true, dropOutcome: 'In TCP HTTP/2, losing packet #1 stalls Stream A, B, AND C simultaneously!' },
      { stepNo: 2, from: 'Browser', to: 'CDN Edge (443)', label: 'HTTP/3 over QUIC (UDP 443 + Built-In TLS 1.3!)', detail: 'QUIC streams run independently over UDP 443 (1-RTT/0-RTT).', insight: 'SECURITY WATCH: Blocking ONLY TCP 443 lets Chrome talk QUIC over UDP 443 invisibly to legacy TCP proxies!', tone: 'green' },
    ],
  },
  'v3-c47-range': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'req1', name: 'Req #1 Byte Range', bitsOrBytes: 'HTTP 206', value: 'Range: bytes=0-4095', role: 'Pulls first 4KB slice of malware payload (`MZ` header split!).' },
      { id: 'req2', name: 'Req #2 Byte Range', bitsOrBytes: 'HTTP 206', value: 'Range: bytes=4096-8191', role: 'Pulls middle slice — naive file carvers miss full hash unless reassembled!' },
      { id: 'reqn', name: 'Req #N Final Chunk', bitsOrBytes: 'HTTP 206', value: 'Content-Range: bytes ...', role: 'Zeek `http.log` tracks status_code=206 & repeated Range headers.', securityNote: 'Hunt repeated HTTP 206 calls to the same rare URI from 1 workstation!' },
    ],
  },

  // Ch 48 (Previously Missing!)
  'v3-c48-rest': {
    primitive: 'event-lanes',
    mode: 'attribution-chain',
    lanes: ['API Gateway Access Log', 'App Auth Audit Log'],
    records: [
      { id: 'r1', lane: 'API Gateway Access Log', time: '11:04:01Z', correlationKey: 'req-992b1', suspicious: true, summary: 'POST /api/v1/tokens | 429 Rate Limit Hit | X-Request-ID=req-992b1', fields: { key: 'req-992b1' } },
      { id: 'r2', lane: 'App Auth Audit Log', time: '11:04:01Z', correlationKey: 'req-992b1', suspicious: true, summary: 'user=svc-ci attempted BOLA IDOR enumeration `/users/1001..1099`', fields: { key: 'req-992b1' } },
      { id: 'r3', lane: 'API Gateway Access Log', time: '11:04:00Z', correlationKey: 'req-110a4', summary: 'GET /api/v1/health | 200 OK', fields: { key: 'req-110a4' } },
    ],
  },
  'v3-c48-ws': {
    primitive: 'sequence-ladder',
    actors: ['Browser JS', 'Reverse Proxy', 'Backend WS'],
    messages: [
      { stepNo: 1, from: 'Browser JS', to: 'Backend WS', label: 'GET /chat | Upgrade: websocket | Connection: Upgrade', detail: 'Starts as standard HTTP/1.1 GET handshake.', insight: 'Watch for Origin header validation! Missing Origin check enables Cross-Site WebSocket Hijacking (CSWSH)!', tone: 'blue' },
      { stepNo: 2, from: 'Backend WS', to: 'Browser JS', label: 'HTTP/1.1 101 Switching Protocols', detail: 'TCP socket upgrades permanently into persistent full-duplex framed stream!', insight: 'Once HTTP 101 succeeds, standard stateless HTTP log parsers stop seeing individual messages inside the socket.', tone: 'green' },
    ],
  },

  // Ch 49 (Previously Missing!)
  'v3-c49-cache': {
    primitive: 'split-compare',
    mode: 'parser-desync',
    leftTitle: 'CDN Cache Key (Path Only)',
    rightTitle: 'Victim Response Served From Edge Cache',
    attackToggleLabel: 'Poison Unkeyed `X-Forwarded-Host: evil.tld` Header',
    defenseToggleLabel: 'Strip Untrusted Headers + Vary/Cache-Control: private',
    normalExplanation: 'Static assets cache cleanly without sensitive session data or attacker-controlled reflection.',
    attackExplanation: 'WEB CACHE POISONING: Origin echoes unkeyed `X-Forwarded-Host` into `<script src>` -> CDN caches poisoned page for `/home` -> ALL normal visitors execute XSS!',
    defenseExplanation: 'DEFENSE ACTIVE: Unkeyed forwarded headers are stripped at CDN edge & personalized pages set `Cache-Control: no-store, private`.',
    parserRawBlock: 'GET /home?cb=1 HTTP/1.1\nHost: legit.com\nX-Forwarded-Host: evil.tld/x.js',
    frontendParse: ['Cache Key ignores X-Forwarded-Host -> stores response under `/home?cb=1`'],
    backendParse: ['Victim visits `/home?cb=1` -> receives cached `<script src="evil.tld/x.js">`!'],
    defaultLeftGauges: [],
  },
  'v3-c49-cdn': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Client -> Cloudflare CDN', role: 'Untrusted Header Check', srcMac: 'WAN', dstMac: 'CF', srcIp: '198.51.100.77', dstIp: '104.16.1.1', ttl: 55, changedFields: [], note: 'Attacker may inject fake `X-Forwarded-For: 127.0.0.1`.' },
      { hop: 'Cloudflare -> Origin App', role: 'Trusted CDN Header', srcMac: 'CF', dstMac: 'APP', srcIp: '172.68.10.2', dstIp: '10.0.1.8', ttl: 54, changedFields: ['srcIp', 'ttl'], note: 'Origin sees Cloudflare proxy Src IP! Trust ONLY `CF-Connecting-IP` (or rightmost CDN-verified IP), NEVER client-spoofed headers!' },
    ],
  },

  // Ch 50 (Previously Missing!)
  'v3-c50-sdwan': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'branch',
    dstNodeId: 'soc',
    nodes: [
      { id: 'branch', label: 'Branch Office', sublabel: 'SD-WAN DIA Enabled', x: 100, y: 120, role: 'pc' },
      { id: 'isp', label: 'Local Broadband DIA', sublabel: 'Direct Internet!', x: 320, y: 60, role: 'attacker' },
      { id: 'hq', label: 'HQ Firewall / Proxy', sublabel: 'Zeek / Suricata', x: 320, y: 185, role: 'router' },
      { id: 'soc', label: 'SOC SIEM Visibility', sublabel: 'Logs Collected', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'd1', from: 'branch', to: 'isp', cost: 1, label: 'DIA Bypass!' },
      { id: 'o1', from: 'branch', to: 'hq', cost: 2, label: 'Overlay Tunnel' },
      { id: 'o2', from: 'hq', to: 'soc', cost: 1, label: 'Inspected Telemetry' },
    ],
    faultPresets: [
      { id: 'dia-blind', label: 'SaaS Breaks Out Locally (DIA Blind Spot)', brokenEdgeIds: ['o1'], insight: 'Direct Internet Access (DIA) improves Office365 speed yet completely bypasses HQ Zeek/Proxy sensors unless Cloud SWG/EDR telemetry covers endpoints!', blockedOrDropped: true },
    ],
  },
  'v3-c50-cgnat': {
    primitive: 'event-lanes',
    mode: 'attribution-chain',
    lanes: ['DMCA / External Alert', 'ISP CGNAT Table', 'Subscriber Lease'],
    records: [
      { id: 'c1', lane: 'DMCA / External Alert', time: '22:14:09Z', correlationKey: '203.0.113.8:52014', suspicious: true, summary: 'Src 203.0.113.8 Port 52014 UTC 22:14:09', fields: { p: '52014' } },
      { id: 'c2', lane: 'ISP CGNAT Table', time: '22:14:09Z', correlationKey: '203.0.113.8:52014', suspicious: true, summary: 'Maps Port 52000-52999 -> CGNAT Private 100.64.22.14', fields: { ip: '100.64.22.14' } },
      { id: 'c3', lane: 'Subscriber Lease', time: '22:10:00Z', correlationKey: '203.0.113.8:52014', suspicious: true, summary: 'Matches Customer Modem ONT #9011 cleanly', fields: { id: '9011' } },
    ],
  },

  // Ch 51 (Previously Missing!)
  'v3-c51-fhrp': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'lan',
    dstNodeId: 'gw1',
    nodes: [
      { id: 'lan', label: 'LAN Subnet', sublabel: 'Uses Virtual GW .1', x: 95, y: 120, role: 'pc' },
      { id: 'gw1', label: 'VRRP Primary (.1)', sublabel: 'Priority 110', x: 320, y: 60, role: 'router' },
      { id: 'rogue', label: 'Attacker VRRP Prio 255!', sublabel: 'Multicast 224.0.0.18', x: 320, y: 185, role: 'attacker' },
    ],
    edges: [
      { id: 'v1', from: 'lan', to: 'gw1', cost: 1, label: 'Normal Default GW' },
      { id: 'v2', from: 'lan', to: 'rogue', cost: 1, label: 'Rogue Priority 255 Hijack!' },
    ],
    faultPresets: [
      { id: 'vrrp-hijack', label: 'Send Spoofed VRRP Priority 255 Advertisement', brokenEdgeIds: ['v1'], insight: 'Without FHRP authentication / VACLs, sending Priority 255 hijacks the Virtual Default Gateway IP & steals ALL subnet egress traffic!', blockedOrDropped: true },
    ],
  },
  'v3-c51-ecmp': {
    primitive: 'link-fail-graph',
    mode: 'ecmp-blindspot',
    srcNodeId: 'src',
    dstNodeId: 'dst',
    nodes: [
      { id: 'src', label: 'Client (Port A)', sublabel: 'SYN -> Path 1', x: 95, y: 120, role: 'pc' },
      { id: 'ids1', label: 'IDS Sensor #1', sublabel: 'Path 1 (Sees SYN ONLY!)', x: 315, y: 60, role: 'sensor' },
      { id: 'ids2', label: 'Unmonitored / Sensor #2', sublabel: 'Path 2 (Reply SYN-ACK)', x: 315, y: 185, role: 'attacker' },
      { id: 'dst', label: 'Server', sublabel: 'Replies via Hash 2', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'p1a', from: 'src', to: 'ids1', cost: 1, label: 'Outbound SYN' },
      { id: 'p1b', from: 'ids1', to: 'dst', cost: 1 },
      { id: 'p2a', from: 'src', to: 'ids2', cost: 2, label: 'Asymmetric Return' },
      { id: 'p2b', from: 'ids2', to: 'dst', cost: 2 },
    ],
    faultPresets: [
      { id: 'ecmp-split', label: 'Asymmetric ECMP Splits Forward vs Reply Paths', brokenEdgeIds: ['p1b'], insight: 'If Outbound crosses Sensor 1 and Return crosses Sensor 2 without flow clustering, Zeek logs broken `SH` (no server reply) & misses HTTP payloads!', blockedOrDropped: true },
    ],
  },

  // Ch 52 (Previously Missing!)
  'v3-c52-gre': {
    primitive: 'byte-map',
    mode: 'mtu-fragment',
    fields: [],
    mtuDefault: 1476,
    payloadDefault: 1500,
    dfDefault: true,
  },
  'v3-c52-vxlan': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'oip', name: 'Outer Underlay IPv4/UDP', bitsOrBytes: '28B (UDP 4789)', value: 'VTEP1 -> VTEP2', role: 'Carries encapsulated virtual traffic across spine-leaf fabric.' },
      { id: 'vx', name: 'VXLAN 24-bit VNI', bitsOrBytes: '8B Header', value: 'VNI 100500', role: 'Identifies virtual tenant segment cleanly across L3 fabric.' },
      { id: 'i_eth', name: 'Inner Tenant Ethernet', bitsOrBytes: '14B + Inner IP/TCP', value: 'Pod-A -> Pod-B', role: 'Entire inner Ethernet frame sits INSIDE UDP payload! Requires 1550+ Jumbo Underlay MTU!', securityNote: 'Standard 1500B underlay routers will drop or fragment VXLAN without >=1550B Jumbo Frames!' },
    ],
  },

  // Ch 53 non-pilot
  'v3-c53-imds': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'IMDSv2 (Session Token Required)',
    rightTitle: 'IMDSv1 (Open to Simple GET SSRF!)',
    attackToggleLabel: 'SSRF Fetch `http://169.254.169.254/latest/meta-data/iam/`',
    defenseToggleLabel: 'Enforce IMDSv2 (PUT Token + Hop-Limit=1)',
    normalExplanation: 'IMDSv2 requires PUT `/latest/api/token` + custom header `X-aws-ec2-metadata-token`, stopping naive SSRF GET fetches.',
    attackExplanation: 'IMDSv1 COMPROMISED: Vulnerable SSRF endpoint simply hits 169.254.169.254 and prints live temporary AWS IAM keys to attacker!',
    defenseExplanation: 'BLOCKED BY IMDSv2: Simple GET SSRF returns HTTP 401 Unauthorized without signed session token header.',
    defaultLeftGauges: [
      { label: 'IAM Credential Exfiltration via SSRF', normalPct: 0, attackPct: 100, limitNote: 'Disable IMDSv1 cloud-wide; enforce IMDSv2 + hop limit 1 for containers!' },
    ],
  },
  'v3-c53-flow': {
    primitive: 'event-lanes',
    mode: 'attribution-chain',
    lanes: ['AWS VPC Flow Logs (eni-0a1b2c)'],
    records: [
      { id: 'fl1', lane: 'AWS VPC Flow Logs (eni-0a1b2c)', time: '03:11:02Z', correlationKey: '10.0.1.25', suspicious: true, summary: 'src=10.0.1.25 dst=10.0.2.10..99 dstport=3389 action=REJECT (East-West Scan!)', fields: { act: 'REJECT' } },
      { id: 'fl2', lane: 'AWS VPC Flow Logs (eni-0a1b2c)', time: '03:11:15Z', correlationKey: '10.0.1.25', suspicious: true, summary: 'src=10.0.1.25 dst=198.51.100.77 dstport=443 bytes=94000000 action=ACCEPT (Exfil!)', fields: { act: 'ACCEPT' } },
      { id: 'fl3', lane: 'AWS VPC Flow Logs (eni-0a1b2c)', time: '03:10:00Z', correlationKey: '10.0.1.9', summary: 'src=10.0.1.9 dst=10.0.1.2 dstport=443 action=ACCEPT (Normal)', fields: { act: 'ACCEPT' } },
    ],
  },

  // Ch 54 (Previously Missing!)
  'v3-c54-vswitch': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Isolated Host-Only / Internal Sandbox',
    rightTitle: 'Bridged + Promiscuous Mode Lab (Unsafe!)',
    attackToggleLabel: 'Detonate Ransomware Sample Inside Bridged VM',
    defenseToggleLabel: 'Switch to Host-Only + Reject Promiscuous/Forged Transmits',
    normalExplanation: 'Isolated vSwitch isolates malware analysis inside dedicated dummy VLANs away from corporate switches & home LAN.',
    attackExplanation: 'SANDBOX ESCAPE RISK: Bridged mode puts live malware directly on office/home LAN -> ARP spoofs neighbors + spreads SMB worms!',
    defenseExplanation: 'ISOLATED SANDBOX: Promiscuous Mode & Forged Transmits disabled on hypervisor vSwitch.',
    defaultLeftGauges: [
      { label: 'Host / LAN Worm Exposure Risk', normalPct: 0, attackPct: 100, limitNote: 'NEVER analyze live malware on a Bridged NIC!' },
    ],
  },
  'v3-c54-hybrid': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'onprem',
    dstNodeId: 'aws',
    nodes: [
      { id: 'onprem', label: 'On-Prem Router', sublabel: 'BGP Primary / Backup', x: 100, y: 120, role: 'router' },
      { id: 'dx', label: 'Dedicated Direct Connect', sublabel: 'Private Fiber BGP', x: 320, y: 60, role: 'switch' },
      { id: 'vpn', label: 'IPsec Site-to-Site', sublabel: 'Encrypted Failover', x: 320, y: 185, role: 'server' },
      { id: 'aws', label: 'Cloud VPC Transit GW', sublabel: '10.100.0.0/16', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'dx1', from: 'onprem', to: 'dx', cost: 1, label: 'DX Private VIF' },
      { id: 'dx2', from: 'dx', to: 'aws', cost: 1 },
      { id: 'vp1', from: 'onprem', to: 'vpn', cost: 4, label: 'Internet IPsec Backup' },
      { id: 'vp2', from: 'vpn', to: 'aws', cost: 4 },
    ],
    faultPresets: [
      { id: 'dx-cut', label: 'Simulate Direct Connect Fiber Outage', brokenEdgeIds: ['dx1'], insight: 'Remember native Direct Connect fiber is NOT encrypted by default! Always pair with IPsec backup or MACsec for confidentiality + failover.' },
    ],
  },

  // Ch 55
  'v3-c55-veth': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Container eth0 (netns)', role: 'veth Pair End A', srcMac: 'vethA', dstMac: 'docker0', srcIp: '172.17.0.2', dstIp: '93.184.216.34', ttl: 64, changedFields: [], note: 'Inside isolated container namespace, eth0 forwards through virtual wire vethA->vethB into host kernel!' },
      { hop: 'Host Linux Bridge (docker0) -> eth0', role: 'Host Kernel Masquerade', srcMac: 'Host-MAC', dstMac: 'GW-MAC', srcIp: '192.168.1.50', dstIp: '93.184.216.34', ttl: 63, changedFields: ['srcMac', 'dstMac', 'srcIp', 'ttl'], note: 'Linux Netfilter POSTROUTING MASQUERADE translates 172.17.0.2 -> Host IP before wire.' },
    ],
  },
  'v3-c55-k8s': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'k8s-svc',
        label: 'Kubernetes NodePort -> Pod Endpoint Trace',
        query: 'Traffic hits Node :30080 -> kube-proxy DNAT Service Resolution',
        insight: 'kube-proxy writes iptables/IPVS rules mapping stable Service ClusterIP/NodePort -> healthy ephemeral Pod IPs (`10.244.x.y`) dynamically!',
        columns: ['Layer', 'Address / Endpoint', 'Translated By', 'Status'],
        rows: [
          { cells: ['External Hit', 'WorkerNode:30080', 'Client Request', 'hit'], status: 'hit' },
          { cells: ['Service VIP', '10.96.45.10:80', 'kube-proxy DNAT', 'hit'], status: 'hit' },
          { cells: ['Healthy Pod', '10.244.2.15:8080', 'CNI Overlay (VXLAN/eBPF)', 'hit'], status: 'hit' },
        ],
      },
    ],
  },
  'v3-c55-netpol': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '10.0.50.14', dstPort: '5432' },
    testPackets: [
      { label: 'Frontend Pod -> DB (:5432) [Allowed]', pkt: { proto: 'TCP', src: '192.168.10.5', dstPort: '5432' } },
      { label: 'Compromised Blog Pod -> DB (:5432)', pkt: { proto: 'TCP', src: '10.0.50.14', dstPort: '5432' } },
    ],
    rules: [
      { id: 'NP1', action: 'ALLOW', proto: 'TCP', src: '192.168.10.0/24', dstPort: '5432', note: 'Label `role: frontend` permitted to DB :5432' },
      { id: 'NP2', action: 'DENY', proto: 'ANY', src: 'ANY', dstPort: 'ANY', note: 'K8s NetworkPolicy Default-Deny Isolates Compromised Pods!' },
    ],
  },

  // Ch 56 (Previously Missing!)
  'v3-c56-pbr': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'ip-rule',
        label: 'Check Linux `ip rule show` Policy Tables',
        query: 'ip rule match before `main` table for dual-homed server',
        insight: 'Linux checks `ip rule` priorities (`0: local`, `32765: custom src rule`, `32766: main`) — Policy-Based Routing fixes asymmetric replies on multi-NIC Linux servers!',
        columns: ['Priority', 'Selector Rule', 'Table Chosen', 'Outcome'],
        rows: [
          { cells: ['0', 'from all lookup local', 'local', 'Local sockets/loopback'], status: 'miss' },
          { cells: ['100', 'from 10.20.0.50 lookup isp2', 'table isp2 (NIC2)', 'Replies leave SAME NIC2!'], status: 'hit' },
          { cells: ['32766', 'from all lookup main', 'main', 'Default routes'], status: 'miss' },
        ],
      },
    ],
  },
  'v3-c56-dns': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'UDP', src: '10.0.50.14', dstPort: '53' },
    testPackets: [{ label: 'Check `/etc/nsswitch.conf` Resolution Precedence', pkt: { proto: 'UDP', src: '10.0.50.14', dstPort: '53' } }],
    rules: [
      { id: 'NS1', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: '53', note: '1. `files`: Checks `/etc/hosts` FIRST (Check for attacker hijacks here!)' },
      { id: 'NS2', action: 'ALLOW', proto: 'UDP', src: 'ANY', dstPort: '53', note: '2. `resolve`: Queries `systemd-resolved` stub (127.0.0.53)' },
      { id: 'NS3', action: 'ALLOW', proto: 'UDP', src: 'ANY', dstPort: '53', note: '3. `dns`: Falls back to `/etc/resolv.conf` upstream DNS servers' },
    ],
  },

  // Ch 57 (Previously Missing!)
  'v3-c57-dns': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'UDP', src: '10.0.50.14', dstPort: '53' },
    testPackets: [{ label: 'Trace Windows Name Lookup & Proxy IR Check', pkt: { proto: 'UDP', src: '10.0.50.14', dstPort: '53' } }],
    rules: [
      { id: 'W1', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: '53', note: '1. C:\\Windows\\System32\\drivers\\etc\\hosts (IR Check!)' },
      { id: 'W2', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: '53', note: '2. DNS Client Memory Cache (`Get-DnsClientCache`)' },
      { id: 'W3', action: 'ALLOW', proto: 'UDP', src: 'ANY', dstPort: '53', note: '3. NRPT Policy + WinHTTP Proxy (`netsh winhttp show proxy`)' },
    ],
  },
  'v3-c57-pktmon': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'WinHTTP / App Socket', role: 'Layer Check', srcMac: 'Host', dstMac: 'FW', srcIp: '10.1.0.5', dstIp: '93.184.216.34', ttl: 128, changedFields: [], note: 'Native `pktmon start --capture` works on built-in Windows 10/11 without installing Wireshark/Npcap!' },
      { hop: 'WFP (Windows Defender FW)', role: 'Drop Point Check!', srcMac: 'Host', dstMac: 'FW', srcIp: '10.1.0.5', dstIp: '93.184.216.34', ttl: 128, changedFields: [], note: '`pktmon etl2pcap` + drop counters pinpoint exact Windows Firewall filter ID dropping packets!' },
    ],
  },

  // Ch 58 (Previously Missing!)
  'v3-c58-hooks': {
    primitive: 'rule-funnel',
    mode: 'netfilter-hooks',
  },
  'v3-c58-conntrack': {
    primitive: 'table-walker',
    mode: 'nat-conntrack',
    natMode: 'snat-pat',
  },

  // Ch 59 (Previously Missing!)
  'v3-c59-bind': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: '127.0.0.1 Loopback Bind (Safe Localhost)',
    rightTitle: '0.0.0.0 Wildcard Bind (Exposed to ALL NICs!)',
    attackToggleLabel: 'Start Dev Database / Admin Panel Bound on `0.0.0.0:6379`',
    defenseToggleLabel: 'Bind Admin APIs Strictly to `127.0.0.1` + Host Firewall',
    normalExplanation: 'Binding services to `127.0.0.1` rejects connections arriving from external Wi-Fi/LAN/Internet cards automatically.',
    attackExplanation: '0.0.0.0 EXPOSURE TRAP: Listening on 0.0.0.0 opens internal Redis/Jupyter/Debug APIs to every device on the LAN & Internet unless blocked!',
    defenseExplanation: 'BOUND TO LOOPBACK: External attackers receive TCP RST even before firewall checks.',
    defaultLeftGauges: [
      { label: 'Service Reachable Over External LAN / WAN', normalPct: 0, attackPct: 100, limitNote: 'Check `ss -tlnp` / `Get-NetTCPConnection` for risky 0.0.0.0 listeners!' },
    ],
  },
  'v3-c59-backlog': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Normal Accept Queue Drain',
    rightTitle: 'SYN Backlog Full + CLOSE_WAIT App Leak',
    attackToggleLabel: 'Stall Application `accept()` -> Overflow Listen Queues',
    normalExplanation: 'Kernel moves completed handshakes from SYN Queue -> Accept Queue rapidly as worker processes call `accept()`.',
    attackExplanation: 'QUEUE OVERFLOW / CLOSE_WAIT LEAK: Too many `CLOSE_WAIT` sockets mean the LOCAL APP forgot to call `close()` cleanly after peer FIN!',
    defaultLeftGauges: [
      { label: 'Listen Backlog Overflow / Stuck Sockets', normalPct: 10, attackPct: 96, limitNote: 'TIME_WAIT = normal 2*MSL cooldown | CLOSE_WAIT = app leak!' },
    ],
  },

  // Ch 60
  'v3-c60-tap': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'core',
    dstNodeId: 'mon',
    nodes: [
      { id: 'core', label: 'Core Traffic Link', sublabel: '1G Full-Duplex (2G Total)', x: 110, y: 120, role: 'router' },
      { id: 'span', label: 'Switch SPAN Port', sublabel: 'Drops Bursts + Bad FCS', x: 320, y: 60, role: 'attacker' },
      { id: 'tap', label: 'Physical Optical TAP', sublabel: 'Zero Drops, Hardware Split', x: 320, y: 185, role: 'switch' },
      { id: 'mon', label: 'tshark + BPF Filter', sublabel: '`tcp port 443`', x: 530, y: 120, role: 'sensor' },
    ],
    edges: [
      { id: 's1', from: 'core', to: 'span', cost: 2, label: 'CPU-Lower Priority' },
      { id: 's2', from: 'span', to: 'mon', cost: 2 },
      { id: 't1', from: 'core', to: 'tap', cost: 1, label: '100% Fidelity' },
      { id: 't2', from: 'tap', to: 'mon', cost: 1 },
    ],
    faultPresets: [
      { id: 'span-drop', label: 'SPAN Oversubscription Drops Under Load', brokenEdgeIds: ['s1'], insight: 'Capture filters (`tcpdump -f`) run in kernel BEFORE disk write keeping captures tiny; Display filters (`wireshark -Y`) hide packets ONLY visually without reducing capture load!' },
    ],
  },
  'v3-c60-tso': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'tso_app', name: 'Capture Before NIC TSO/GSO', bitsOrBytes: 'Seen Locally: 16,384 B!', value: 'App -> Kernel Buffer', role: 'TCP Segmentation Offload lets Kernel hand giant 16KB buffers to NIC hardware — local tcpdump sees >1500B "false jumbo" frames!', securityNote: 'Real wire packets split by NIC are STILL normal <= 1500B!' },
      { id: 'tso_wire', name: 'Wire Segment After NIC Split', bitsOrBytes: 'Actual Wire: 1,500 B', value: 'MTU 1500B Each', role: 'Remote TAP sensors see clean MTU-compliant 1500B wire packets.' },
    ],
  },

  // Ch 61 (Previously Missing!)
  'v3-c61-nmap': {
    primitive: 'sequence-ladder',
    actors: ['Nmap Scanner', 'Firewall Policy', 'Target Host'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'Nmap Scanner', to: 'Target Host', label: 'SYN Scan (-sS) Probe -> Port 22', detail: 'Half-open scan never finishes TCP handshake when port responds.', insight: 'OPEN = SYN-ACK (Scanner immediately sends RST); CLOSED = RST; FILTERED = No reply / ICMP Unreach!', tone: 'blue', droppable: true, dropOutcome: 'No Reply = Firewall silently dropped probe -> Nmap marks port FILTERED!' },
      { stepNo: 2, from: 'Target Host', to: 'Nmap Scanner', label: 'SYN-ACK Reply -> Nmap Sends Immediate RST!', detail: 'Aborts before kernel app accept() in classic stealth scans (modern IDS still detects SYN bursts!).', insight: 'UDP `-sU` is slow because Open ports rarely reply while Closed sends rate-limited ICMP Type 3 Code 3.', tone: 'amber' },
    ],
  },
  'v3-c61-flow': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'NetFlow / IPFIX (Metadata Flight Recorder)',
    rightTitle: 'Full PCAP (Every Byte Recorded)',
    attackToggleLabel: 'Store 100 Gbps Enterprise Backbone For 90 Days',
    normalExplanation: 'NetFlow records 5-tuple metadata (`src, dst, bytes, duration`) at ~0.5% storage cost — letting SOC hunt 90-day lateral movement fast!',
    attackExplanation: 'FULL PCAP COST: Full packet captures retain HTTP payloads/files yet fill TBs within hours — keep rolling PCAP rings for 24–72h + long NetFlow retention!',
    defaultLeftGauges: [
      { label: 'Storage Volume Used (TB/Month)', normalPct: 8, attackPct: 100, limitNote: 'NetFlow = who talked to whom & when | PCAP = exact bytes exchanged!' },
    ],
  },

  // Ch 62 (Previously Missing!)
  'v3-c62-ladder': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '10.0.50.14', dstPort: '443' },
    testPackets: [{ label: 'Isolate "Website Not Loading" Fault Layer', pkt: { proto: 'TCP', src: '10.0.50.14', dstPort: '443' } }],
    rules: [
      { id: 'L1', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: '0', note: '1. Physical / IP (`ip addr`, Link UP)' },
      { id: 'L2', action: 'ALLOW', proto: 'ANY', src: 'ANY', dstPort: '0', note: '2. Neighbor ARP & Default Gateway (`arp -a`, ping GW)' },
      { id: 'L3', action: 'ALLOW', proto: 'UDP', src: 'ANY', dstPort: '53', note: '3. DNS Resolution (`dig`, `nslookup` returns valid IP?)' },
      { id: 'L4', action: 'ALLOW', proto: 'TCP', src: '10.0.50.0/24', dstPort: '443', note: '4. TCP Port & TLS Check (`Test-NetConnection :443`, `curl -v`)' },
    ],
  },
  'v3-c62-anom': {
    primitive: 'slider-gauge',
    mode: 'perf-budget',
    sliderLabel: 'Retransmission + Half-Open Ratio',
    min: 0,
    max: 100,
    step: 10,
    defaultVal: 20,
    unit: '%',
    presets: [{ label: 'Cable Fault (15% Loss)', value: 15, note: 'CRC drops' }, { label: 'Tail-Drop Queue (45%)', value: 45, note: 'Business burst' }, { label: 'Attack Anomaly (90%)', value: 90, note: 'Massive SYN/Scan flood' }],
    bands: [
      { maxVal: 25, tone: 'good', summary: 'Benign / Cable Noise: Gradual RTT rise, matching normal traffic destinations and legitimate user ports.', metrics: [{ label: 'Pattern', value: 'Expected endpoints, zero scan fan-out' }] },
      { maxVal: 65, tone: 'warn', summary: 'Congestion Tail-Drop: Bursty peak hours slow downloads cleanly without unusual dst ports.', metrics: [{ label: 'Remedy', value: 'QoS prioritization / link upgrade' }] },
      { maxVal: 100, tone: 'bad', summary: 'ATTACK ANOMALY: Sudden off-hours spike in S0 half-open SYNs, massive outbound upload bytes, or sweeping dest ports!', metrics: [{ label: 'Zeek Signal', value: 'High S0 / REJ counts across non-baseline IPs' }] },
    ],
  },
};
