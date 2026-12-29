import type { ChapterVisualizerPack } from '../../types/visualExplorer';
import { buildScenario, NET_SOC_NODES } from './builders';

export const NETWORKING_SOC_PACKS: Record<string, ChapterVisualizerPack> = {
  'networking-vol3-ch47': {
    chapterId: 'networking-vol3-ch47',
    scenarios: [
      buildScenario({
        id: 'net47-quic',
        tabLabel: 'Topic 1: HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)',
        isImportant: true,
        kind: 'packet',
        acronym: 'HTTP/3 QUIC',
        fullName: 'HTTP Evolution: Multiplexed Streams & UDP QUIC (Port 443)',
        osiLayer: 7,
        overview: 'HTTP/3 runs QUIC over UDP 443 with built-in TLS 1.3, 0-RTT resume, and independent streams (no TCP Head-of-Line blocking).',
        specs: [
          { label: 'HTTP/1.1', value: 'Text, 1 request per TCP conn at a time' },
          { label: 'HTTP/2', value: 'Binary frames, multiplexed over 1 TCP conn' },
          { label: 'HTTP/3', value: 'QUIC over UDP 443 (built-in TLS 1.3)' },
        ],
        steps: [
          { title: 'QUIC INITIAL (UDP:443)', subtitle: 'Combines Transport + TLS 1.3 ClientHello in 1 packet', detail: 'QUIC eliminates separate TCP 3-way handshake + TLS handshake RTTs.', samjho: 'QUIC UDP 443 par chalta hai aur handshake + TLS ko ek saath mila kar super fast connection banata hai!', from: 'c', to: 's', linkLabel: 'QUIC Initial (UDP:443)', encrypted: true, proto: 'QUIC', tone: 'teal', size: '1200 B' },
          { title: 'INDEPENDENT MULTIPLEXED STREAMS', subtitle: 'Loss on Stream 1 does not stall Stream 2', detail: 'Unlike TCP where 1 lost segment stalls all HTTP/2 streams, QUIC streams recover independently.', samjho: 'Ek stream ka packet kho jaye to baaki streams rukti nahi — zero head-of-line blocking!', from: 's', to: 'c', linkLabel: 'Stream 1 & 2 Parallel', encrypted: true, proto: 'HTTP/3', tone: 'green', size: '840 B' },
        ],
      }),
    ],
  },

  'networking-vol3-ch53': {
    chapterId: 'networking-vol3-ch53',
    scenarios: [
      buildScenario({
        id: 'net53-vpc',
        tabLabel: 'Topic 1: VPC NACL vs Security Group & Flow Logs',
        isImportant: true,
        kind: 'packet',
        acronym: 'CLOUD VPC',
        fullName: 'Cloud Subnet NACL (Stateless), Security Group (Stateful) & VPC Flow Logs',
        osiLayer: 4,
        overview: 'Traffic hits Subnet NACL (stateless allow/deny rules) first, then ENI Security Group (stateful allow-only), logged in VPC Flow Logs.',
        specs: [
          { label: 'NACL', value: 'Subnet level, Stateless, Supports explicit DENY' },
          { label: 'SEC GROUP', value: 'Instance ENI level, Stateful, Allow-only' },
          { label: 'FLOW LOGS', value: 'ACCEPT / REJECT metadata for Cloud IR' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'NACL + SG EVALUATION', subtitle: 'Inbound SSH :22 checked against NACL then SG', detail: 'If SG lacks :22 rule, packet is dropped and recorded as REJECT in VPC Flow Logs.', samjho: 'NACL colony ka gate hai (stateless) aur Security Group ghar ka lock (stateful) — dono pass hone par hi EC2 tak traffic aata hai!', from: 'atk', to: 'fw', linkLabel: 'Inbound :22 -> REJECT', attack: true, proto: 'SG-DROP', tone: 'rose', size: '60 B' },
          { title: 'VPC FLOW LOG -> SIEM', subtitle: 'CloudWatch/S3 exports REJECT telemetry', detail: 'SOC queries Flow Logs for REJECT spikes to spot cloud port scans or misconfigured public SGs.', samjho: 'SOC analyst VPC Flow Logs mein `REJECT` aur `ACCEPT` dekh kar turant cloud scan pakad leta hai.', from: 'fw', to: 'siem', linkLabel: 'Flow Log: REJECT :22', proto: 'FLOWLOG', tone: 'amber', size: '140 B' },
        ],
      }),
    ],
  },

  'networking-vol4-ch71': {
    chapterId: 'networking-vol4-ch71',
    scenarios: [
      buildScenario({
        id: 'net71-dnstun',
        tabLabel: 'Topic 1: DNS Tunneling C2 & Entropy Detection',
        isImportant: true,
        kind: 'packet',
        acronym: 'DNS C2',
        fullName: 'DNS Tunneling Exfiltration vs High-Entropy SOC Detection',
        osiLayer: 7,
        overview: 'Malware encodes stolen data or C2 commands inside long base64/hex DNS subdomains (e.g. aGVsbG8xMjM.evil.com) to bypass firewalls.',
        specs: [
          { label: 'TECHNIQUE', value: 'MITRE T1071.004 (DNS Tunneling)' },
          { label: 'INDICATORS', value: 'Long subdomains (>50 chars), High Entropy, TXT/NULL spikes' },
          { label: 'DETECTION', value: 'Zeek dns.log + Shannon Entropy + NXDOMAIN ratio' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'ENCODED SUBDOMAIN QUERY', subtitle: 'Host queries 4f7a9c2e1b8d...c2.evil.com (TXT)', detail: 'Compromised host leaks chunks of stolen data encoded in DNS query labels because UDP 53 is allowed outbound.', samjho: 'Firewall HTTP rok de tab bhi aksar UDP 53 DNS khula rehta hai — malware chori ka data lamba domain bana kar DNS se bahar bhejta hai!', from: 'atk', to: 'fw', linkLabel: 'TXT 4f7a9c2e...evil.com', attack: true, proto: 'DNS-TUN', tone: 'rose', size: '210 B' },
          { title: 'ZEEK / SIEM ENTROPY ALERT', subtitle: 'High subdomain length + unique query burst flagged', detail: 'SIEM triggers on Shannon entropy > 3.8 and hundreds of unique subdomains to 1 parent domain.', samjho: 'Normal sites itne ajeeb lambe random subdomains nahi puchhti — SIEM entropy aur length se turant pakad leta hai!', from: 'fw', to: 'siem', linkLabel: 'Alert: High DNS Entropy', proto: 'SOC-DET', tone: 'amber', size: '180 B' },
        ],
      }),
    ],
  },

  'networking-vol4-ch72': {
    chapterId: 'networking-vol4-ch72',
    scenarios: [
      buildScenario({
        id: 'net72-beacon',
        tabLabel: 'Topic 1: C2 Beaconing Intervals & Jitter Analysis',
        isImportant: true,
        kind: 'packet',
        acronym: 'BEACON',
        fullName: 'Periodic Malware Beaconing, Jitter & Exfiltration Detection',
        osiLayer: 7,
        overview: 'C2 implants phone home every N seconds (e.g. 60s ± 10% jitter) with small consistent byte sizes — unlike human browsing.',
        specs: [
          { label: 'PATTERN', value: 'Fixed Δt intervals (e.g. 54s–66s with 10% jitter)' },
          { label: 'PAYLOAD', value: 'Small uniform bytes (e.g. ~240B) 24/7' },
          { label: 'HUNTING', value: 'Zeek conn.log delta_t + RITA / Splunk streamstats' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'PERIODIC HEARTBEAT (60s ± JITTER)', subtitle: 'Host calls 198.51.100.45:443 at 00:01, 00:02, 00:03', detail: 'Malware sleeps 60s with random ±10% jitter to evade naive exact-interval rules.', samjho: 'Insan raat ke 3 baje bhi har 60 second mein same IP par 240 bytes nahi bhejta — ye C2 beacon ki pakki nishani hai!', from: 'atk', to: 'fw', linkLabel: 'Beacon 240B (Δt ≈ 60s)', attack: true, proto: 'BEACON', tone: 'rose', size: '240 B' },
          { title: 'SPLUNK STREAMSTATS CORRELATION', subtitle: 'Low variance in Δt & byte count flags C2', detail: 'Threat hunter groups by (src_ip, dst_ip) and detects tight interval clustering over 24h.', samjho: 'Splunk mein `streamstats` se time-gap check karke SOC analyst stealthy jitter beacon bhi pakad leta hai.', from: 'fw', to: 'siem', linkLabel: 'Beacon Score: 0.96', proto: 'HUNT', tone: 'amber', size: '160 B' },
        ],
      }),
    ],
  },

  'networking-vol4-ch74': {
    chapterId: 'networking-vol4-ch74',
    scenarios: [
      buildScenario({
        id: 'net74-zeek',
        tabLabel: 'Topic 1: Zeek Logs (conn.log + dns.log + http.log + ssl.log)',
        isImportant: true,
        kind: 'packet',
        acronym: 'ZEEK',
        fullName: 'Zeek Network Security Monitor Structured Telemetry',
        osiLayer: 7,
        overview: 'Zeek passively converts raw packets into rich structured JSON/TSV logs linked globally by a single `uid` (Connection ID).',
        specs: [
          { label: 'KEY FIELD', value: 'uid (Links conn, dns, http, ssl, files logs)' },
          { label: 'CONN STATES', value: 'SF (Clean), S0 (No reply), REJ (Refused), RSTO' },
          { label: 'JA3 / JA4', value: 'Logged inside ssl.log for TLS fingerprinting' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'PASSIVE TAP -> ZEEK PARSER', subtitle: 'Zeek dissects flow and assigns uid=C9xK2m1p', detail: 'Every protocol parser (DNS, HTTP, SSL, Kerberos) emits structured logs sharing uid=C9xK2m1p.', samjho: 'Zeek har connection ko ek unique ID (`uid`) deta hai — isse aap ek hi click mein us connection ka DNS, TLS, aur HTTP sab jod sakte hain!', from: 'atk', to: 'fw', linkLabel: 'uid=C9xK2m1p', proto: 'ZEEK-UID', tone: 'teal', size: '320 B' },
          { title: 'CONN_STATE + JA4 PIVOT IN SIEM', subtitle: 'conn_state=SF + rare JA4 hash -> C2 confirmed', detail: 'SOC correlates conn.log (bytes_out, duration) with ssl.log JA4 & SNI.', samjho: '`conn_state=S0` scan dikhata hai aur `SF` complete session — Zeek logs se poori attack story secondon mein saaf ho jati hai.', from: 'fw', to: 'siem', linkLabel: 'conn.log + ssl.log -> SIEM', proto: 'ZEEK-LOG', tone: 'green', size: '512 B' },
        ],
      }),
    ],
  },

  'networking-vol4-ch75': {
    chapterId: 'networking-vol4-ch75',
    scenarios: [
      buildScenario({
        id: 'net75-suricata',
        tabLabel: 'Topic 1: Suricata Rule Anatomy & Alerting',
        isImportant: true,
        kind: 'packet',
        acronym: 'SURICATA',
        fullName: 'Suricata IDS/IPS Signatures (eve.json) & Rule Tuning',
        osiLayer: 7,
        overview: 'Suricata inspects multi-threaded streams against rules (`alert http $HOME_NET any -> $EXTERNAL_NET any`) and outputs `eve.json`.',
        specs: [
          { label: 'RULE PARTS', value: 'Action + Header + Options (msg, content, pcre, sid)' },
          { label: 'STICKY BUFFERS', value: 'http.uri, http.user_agent, tls.sni, dns.query' },
          { label: 'OUTPUT', value: 'eve.json (Alerts + Flow + DNS + HTTP)' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'SIGNATURE BUFFER MATCH', subtitle: 'Sticky buffer http.user_agent matches "curl/evil-c2"', detail: 'Suricata normalizes HTTP stream and checks fast_pattern content before expensive regex.', samjho: 'Suricata rule ke `http.user_agent` ya `tls.sni` sticky buffer mein exact signature match hote hi alert fire hota hai!', from: 'atk', to: 'fw', linkLabel: 'Match sid:2099001', attack: true, proto: 'IDS-MATCH', tone: 'rose', size: '310 B' },
          { title: 'EVE.JSON ALERT -> IPS DROP', subtitle: 'Emits eve.json alert (or drops if IPS inline)', detail: 'In IDS mode alerts go to SIEM; in IPS mode `drop` rule blocks the malicious stream.', samjho: 'IDS sirf alert (`eve.json`) bhejta hai, aur IPS inline mode mein packet ko wahin DROP kar deta hai.', from: 'fw', to: 'siem', linkLabel: 'eve.json Alert (sid:2099001)', proto: 'EVE-JSON', tone: 'amber', size: '420 B' },
        ],
      }),
    ],
  },

  'networking-vol3-ch55': {
    chapterId: 'networking-vol3-ch55',
    scenarios: [
      buildScenario({
        id: 'net55-k8s-cni',
        tabLabel: 'Topic 1: Pod IP, ClusterIP Service & CNI Routing',
        isImportant: true,
        kind: 'packet',
        acronym: 'K8S CNI',
        fullName: 'Kubernetes Ingress -> Service (kube-proxy) -> Pod Network Namespace',
        osiLayer: 4,
        overview: 'External traffic enters Ingress Controller, maps via ClusterIP virtual IP (iptables/eBPF in kube-proxy), and routes over CNI overlay/BGP to target Pod IP.',
        specs: [
          { label: 'POD CIDR', value: 'Every Pod gets unique Cluster-wide IP via CNI' },
          { label: 'SERVICE VIP', value: 'ClusterIP load-balances across healthy Pod endpoints' },
          { label: 'CNI PLUGINS', value: 'Cilium (eBPF), Calico (BGP/Policy), Flannel' },
        ],
        steps: [
          { title: 'INGRESS -> CLUSTERIP VIP', subtitle: 'Ingress resolves Service DNS `api-svc.prod.svc.cluster.local`', detail: 'CoreDNS returns ClusterIP; eBPF/kube-proxy rewrites VIP -> live Pod IP.', samjho: 'Pods bante-mitte rehte hain isliye CoreDNS hamesha stable Service IP deta hai jo traffic sahi Pod tak bhejti hai.', from: 'c', to: 'r', linkLabel: 'Ingress -> Service VIP', proto: 'K8S-SVC', tone: 'blue', size: '280 B' },
          { title: 'CNI VETH -> POD NAMESPACE', subtitle: 'Routed through veth0 inside Pod network namespace (:8080)', detail: 'Container network interface isolates Pod eth0 via Linux namespaces & cgroups.', samjho: 'Har Pod ka apna isolated network room (netns) hota hai jahan `veth` wire packet andar pahunchata hai.', from: 'r', to: 's', linkLabel: 'CNI eBPF -> Pod :8080', proto: 'CNI-POD', tone: 'green', size: '310 B' },
        ],
      }),
      buildScenario({
        id: 'net55-k8s-netpol',
        tabLabel: 'Topic 2: NetworkPolicy Zero-Trust (Default Deny)',
        isImportant: true,
        kind: 'packet',
        acronym: 'NETPOL',
        fullName: 'Kubernetes NetworkPolicy Pod-to-Pod East-West Isolation',
        osiLayer: 4,
        overview: 'By default all K8s pods can talk to all pods (flat L3)! Applying a `default-deny` NetworkPolicy blocks lateral movement from compromised frontend pods.',
        specs: [
          { label: 'DEFAULT RISK', value: 'Compromised Frontend Pod scans DB/Kubelet directly!' },
          { label: 'ZERO TRUST', value: 'Default-Deny-All + explicit label selector allowlist' },
          { label: 'RUNTIME SOC', value: 'Falco / Tetragon alerts on shell inside container' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'LATERAL PROBE BLOCKED BY NETPOL', subtitle: 'Compromised `role:web` pod tries Redis :6379 directly', detail: 'Calico/Cilium eBPF policy enforces `ingress.from` label rules and drops unauthorized pod traffic.', samjho: 'Agar NetworkPolicy lagao to hacked Web Pod DB/Redis ki taraf jhaank bhi nahi sakta — wahin DROP!', from: 'atk', to: 'fw', linkLabel: 'Pod Probe :6379 -> DROP', attack: true, proto: 'NETPOL', tone: 'rose', size: '64 B' },
          { title: 'ALLOWED API -> DB PATH + FALCO TELEMETRY', subtitle: 'Only `app:checkout` permitted to `:5432`; probe sent to SIEM', detail: 'Permitted microservice label crosses cleanly while dropped lateral packets alert SOC.', samjho: 'Sirf authorized microservice label ko entry milti hai, aur block attempt SIEM mein log hota hai!', from: 'fw', to: 'siem', linkLabel: 'Audit Alert + Drop Logged', proto: 'CILIUM', tone: 'amber', size: '240 B' },
        ],
      }),
      buildScenario({
        id: 'net55-mixed-k8s',
        tabLabel: 'Mixed: All Topics (Ingress -> Pod -> Metadata/NetPol)',
        isMixed: true,
        kind: 'packet',
        acronym: 'K8S IR',
        fullName: 'Full Kubernetes Breach Path Blocked by NetPol + Metadata Egress Deny',
        osiLayer: 7,
        overview: 'Unifies external Ingress, internal Service routing, Cloud Metadata `169.254.169.254` egress block, and container runtime detection.',
        specs: [
          { label: 'IMDS BLOCK', value: 'Deny egress to 169.254.169.254/32 (stops IAM theft!)' },
          { label: 'RBAC LEAST', value: 'Disable automountServiceAccountToken where unneeded' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'SSRF ATTEMPTS CLOUD METADATA (169.254.169.254)', subtitle: 'Container queries IMDSv1 endpoint to steal node IAM token', detail: 'Egress NetworkPolicy drops RFC 3927 link-local metadata IP traffic from workloads.', samjho: 'Container se `169.254.169.254` (cloud IAM secret address) par egress block hone se token chori ruk jati hai!', from: 'atk', to: 'fw', linkLabel: 'Deny 169.254.169.254', attack: true, proto: 'IMDS-DENY', tone: 'rose', size: '128 B' },
          { title: 'RUNTIME CONTAINER ALERT -> CONTAIN POD', subtitle: 'SOC isolates offending pod label without crashing cluster', detail: 'Incident responder quarantines pod network & inspects image digest/process tree.', samjho: 'Cluster band kiye bina sirf compromised Pod quarantine karke incident contain kiya jata hai!', from: 'fw', to: 'siem', linkLabel: 'Pod Isolated + Forensics', proto: 'K8S-IR', tone: 'green', size: '300 B' },
        ],
      }),
    ],
  },

  'networking-vol3-ch60': {
    chapterId: 'networking-vol3-ch60',
    scenarios: [
      buildScenario({
        id: 'net60-tcpdump-snap',
        tabLabel: 'Topic 1: BPF Capture Filter vs Wireshark Display Filter',
        isImportant: true,
        kind: 'packet',
        acronym: 'PCAP BPF',
        fullName: 'tcpdump Capture Filters (BPF) vs Wireshark Display Filters',
        osiLayer: 4,
        overview: 'Capture filters (`tcpdump -i eth0 "host 10.0.0.5 and port 443"`) drop noise BEFORE writing disk; Display filters (`http.request.method == "POST"`) search saved PCAPs.',
        specs: [
          { label: 'CAPTURE (BPF)', value: 'tcp port 53 and host 10.1.2.3 (Low RAM/Disk)' },
          { label: 'DISPLAY', value: 'tcp.flags.syn==1 && tcp.flags.ack==0 (Post-capture)' },
          { label: 'PRO TIP', value: 'Always use `-nn -w out.pcap` in tcpdump!' },
        ],
        steps: [
          { title: 'KERNEL BPF CAPTURE FILTER (-w)', subtitle: 'Filters wire packets in kernel before writing out.pcap', detail: '`-nn` avoids slow DNS/port resolution that drops packets on busy links.', samjho: 'Capture filter (`host ... and port ...`) bheed mein se sirf kaam ke packets file mein likhta hai, disk bharne se bachata hai!', from: 'c', to: 'r', linkLabel: 'tcpdump -nn -i eth0 -w cap.pcap', proto: 'BPF-CAP', tone: 'blue', size: '128 B' },
          { title: 'WIRESHARK DISPLAY + FOLLOW STREAM', subtitle: 'Display filter isolates C2 POST + Follow TCP Stream', detail: 'SOC inspects payload & exports objects (HTTP executables / TLS certs).', samjho: 'Wireshark mein display filter + Follow TCP Stream se poori conversation ek saaf text page mein dikh jati hai!', from: 'r', to: 's', linkLabel: 'Display Filter -> Export Objects', proto: 'TSHARK', tone: 'green', size: '420 B' },
        ],
      }),
      buildScenario({
        id: 'net60-mixed-pcap',
        tabLabel: 'Mixed: All Topics (tcpdump -> tshark -> Malware Extract)',
        isMixed: true,
        kind: 'packet',
        acronym: 'PCAP IR',
        fullName: 'SOC Full PCAP Workflow: Capture -> Statistical Triage -> File Carve',
        osiLayer: 7,
        overview: 'Combines Protocol Hierarchy stats, Conversations endpoints, Export HTTP Objects, and SHA-256 hashing of extracted payloads.',
        specs: [
          { label: 'TRIAGE ORDER', value: 'Protocol Hierarchy -> Conversations -> Expert Info' },
          { label: 'CLI EXPORT', value: 'tshark -r cap.pcap --export-objects http,./out' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'STATISTICS -> ENDPOINTS & CONV', subtitle: 'Spot top byte talker 198.51.100.45 uploading 420 MB', detail: 'Conversation table immediately exposes asymmetric data exfiltration spikes.', samjho: 'Lakho packets padhne se pehle Endpoints/Conversations table check karo — sabse zyada data bhejne wala IP turant chamak jata hai!', from: 'atk', to: 'fw', linkLabel: '420 MB Outbound Spike', attack: true, proto: 'PCAP-STAT', tone: 'rose', size: '420 MB' },
          { title: 'CARVE PAYLOAD + HASH -> SIEM IOC', subtitle: 'Export HTTP/SMB object -> compute SHA256 -> block hash', detail: 'Malicious payload carved safely without executing, hashed and distributed across EDR.', samjho: 'Wireshark/tshark se dropped `.exe`/`.ps1` safely extract karke uska SHA-256 hash blocklist mein daal do!', from: 'fw', to: 'siem', linkLabel: 'Carve File -> SHA256 IOC', proto: 'CARVE', tone: 'green', size: '64 KB' },
        ],
      }),
    ],
  },

  'networking-vol4-ch65': {
    chapterId: 'networking-vol4-ch65',
    scenarios: [
      buildScenario({
        id: 'net65-arp-spoof',
        tabLabel: 'Topic 1: ARP Spoofing MitM & Dynamic ARP Inspection',
        isImportant: true,
        kind: 'packet',
        acronym: 'ARP / DAI',
        fullName: 'Gratuitous ARP Poisoning vs Switch DAI Defense',
        osiLayer: 2,
        overview: 'ARP has zero authentication! Attacker sends fake Gratuitous ARP saying "I am the Gateway 192.168.1.1" so victim traffic detours through attacker.',
        specs: [
          { label: 'ATTACK', value: 'Unsolicited ARP Reply overwrites victim ARP cache' },
          { label: 'DEFENSE', value: 'Dynamic ARP Inspection (DAI) + DHCP Snooping DB' },
          { label: 'HUNT', value: 'Detect MAC flapping / 1 MAC claiming Gateway IP' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'POISONED GRATUITOUS ARP', subtitle: 'Rogue host claims "Gateway .1.1 is at AA:BB:CC:EE:EE:EE"', detail: 'Without DAI, hosts blindly update MAC tables for the default gateway.', samjho: 'ARP andha hota hai — attacker jhooth bolta hai "Main Gateway hoon", aur victim saara traffic attacker ko bhejne lagta hai!', from: 'atk', to: 'fw', linkLabel: 'Fake ARP: .1.1 -> Evil MAC', attack: true, proto: 'ARP-SPOOF', tone: 'rose', size: '42 B' },
          { title: 'SWITCH DAI DROPS + ALERTS SOC', subtitle: 'Switch compares ARP vs DHCP Snooping binding table -> MISMATCH', detail: 'Untrusted access port packet violates IP-MAC-Port binding database and is dropped immediately.', samjho: 'DAI Switch ki checking counter hai — DHCP database se IP/MAC match na hote hi fake ARP packet wahin DROP!', from: 'fw', to: 'siem', linkLabel: 'DAI Violation -> PortErr', proto: 'DAI-DEF', tone: 'green', size: '64 B' },
        ],
      }),
      buildScenario({
        id: 'net65-mixed-l2',
        tabLabel: 'Mixed: All Topics (DHCP Snooping + DAI + Port Security)',
        isMixed: true,
        kind: 'packet',
        acronym: 'L2 SHIELD',
        fullName: 'Layer 2 Defense Trinity: Port Security + DHCP Snooping + DAI',
        osiLayer: 2,
        overview: 'How switches chain 3 controls: Port Security stops CAM starvation, DHCP Snooping stops Rogue DHCP, and DAI validates every ARP frame.',
        specs: [
          { label: 'CAM FLOOD', value: 'Port Security limits max MACs per switchport' },
          { label: 'ROGUE DHCP', value: 'DHCP Snooping allows Server Offers ONLY on Uplink Trust ports' },
        ],
        steps: [
          { title: 'PORT-SECURITY CAPS MAC FLOODING', subtitle: 'Port Gi0/5 capped at max 2 MAC addresses (restrict/shutdown)', detail: 'Prevents `macof` from overflowing switch CAM table into fail-open broadcast hub mode.', samjho: 'Port Security ek port par MAC limit lagata hai taaki attacker switch ko hub bana kar sniff na kar sake.', from: 'c', to: 'r', linkLabel: 'PortSec Max MACs=2', proto: 'PORT-SEC', tone: 'blue', size: '64 B' },
          { title: 'DHCP SNOOPING FEEDS DAI TABLE', subtitle: 'Builds trusted [MAC | IP | VLAN | Port] database', detail: 'Rogue DHCP offers on untrusted ports drop, while real leases authorize DAI ARP checks.', samjho: 'DHCP Snooping asli register banata hai aur DAI har ARP check usi register se milata hai — teeno milkar L2 rock-solid banate hain!', from: 'r', to: 's', linkLabel: 'Snooping DB -> DAI Enforce', proto: 'L2-TRINITY', tone: 'green', size: '96 B' },
        ],
      }),
    ],
  },

  'networking-vol4-ch76': {
    chapterId: 'networking-vol4-ch76',
    scenarios: [
      buildScenario({
        id: 'net76-splunk-pipe',
        tabLabel: 'Topic 1: Splunk SPL Pipeline & CIM Normalization',
        isImportant: true,
        kind: 'packet',
        acronym: 'SPLUNK SPL',
        fullName: 'Index Search -> Pipe Transform -> stats / transaction Correlation',
        osiLayer: 7,
        overview: 'Fast Splunk SPL narrows early (`index=sec sourcetype=zeek action=blocked`), normalizes fields via CIM, and aggregates anomalies using `stats` / `tstats`.',
        specs: [
          { label: 'FAST FILTER', value: 'Always put index= + sourcetype= BEFORE first pipe `|`!' },
          { label: 'AGGREGATION', value: 'stats count dc(dest_port) values(uri) by src_ip' },
          { label: 'CIM NORMALIZE', value: 'Maps src/src_ip/c-ip -> Unified `src` field' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'BASE SEARCH + CIM NORMALIZATION', subtitle: 'Firewall + Windows + Zeek fields aligned to Data Models', detail: 'CIM standardizes vendor field names (`client_ip`, `srcaddr`, `id.orig_h`) into `src`.', samjho: 'Alag-alag devices IP ke alag naam likhte hain — CIM sabko ek common naam (`src`, `dest`) deta hai taaki ek query sab par chale!', from: 'fw', to: 'siem', linkLabel: 'Ingest + CIM Normalize', proto: 'CIM', tone: 'blue', size: '512 B' },
          { title: 'STATS DC() + WHERE ANOMALY ALERT', subtitle: '| stats dc(dest_port) as ports by src | where ports > 50', detail: 'Distinct-count (`dc`) flags horizontal port sweeps & credential spraying across logs.', samjho: '`stats dc(dest_port)` seconds mein pakad leta hai ki ek hi IP 500 alag ports par khatkhata raha hai!', from: 'siem', to: 'srv', linkLabel: 'Notable Alert Triggered', attack: true, proto: 'SPL-ALERT', tone: 'amber', size: '256 B' },
        ],
      }),
      buildScenario({
        id: 'net76-mixed-ir',
        tabLabel: 'Mixed: All Topics (Multi-Log Attack Chain Correlation)',
        isMixed: true,
        kind: 'packet',
        acronym: 'SIEM CHAIN',
        fullName: 'Correlating Phishing Email -> Sysmon Execution -> Zeek C2 Beacon',
        osiLayer: 7,
        overview: 'How L2/L3 SOC analysts stitch O365 + Windows Sysmon + Zeek into one high-confidence incident timeline.',
        specs: [
          { label: 'PIVOT KEY', value: 'user -> host -> PID -> src_ip -> uid' },
          { label: 'OUTPUT', value: 'High-Fidelity Risk-Based Alerting (RBA)' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'PIVOT HOST -> PROCESS TREE', subtitle: '4688/Sysmon 1 links user click -> powershell -> outbound IP', detail: 'Correlating host PID to network socket identifies exact malware binary responsible for C2.', samjho: 'Sirf IP block karna kaafi nahi — SIEM correlation dikhata hai ki kis user ne, kis Excel macro se ye outbound connection shuru kiya!', from: 'srv', to: 'siem', linkLabel: 'Email + Sysmon + Zeek Stitch', proto: 'RBA-CHAIN', tone: 'teal', size: '900 B' },
          { title: 'CONTAIN + SOAR PLAYBOOK', subtitle: 'Isolate endpoint via EDR + sinkhole C2 domain', detail: 'Verified timeline drives safe containment and executive IR report.', samjho: 'Complete proof ke baad host isolate karke domain/IP block — yahi L2 SOC mastery hai!', from: 'siem', to: 'fw', linkLabel: 'Isolate Host & Block C2', proto: 'SOAR', tone: 'green', size: '240 B' },
        ],
      }),
    ],
  },

  'networking-vol4-ch81': {
    chapterId: 'networking-vol4-ch81',
    scenarios: [
      buildScenario({
        id: 'net81-ssrf-bola',
        tabLabel: 'Topic 1: SSRF + API BOLA (IDOR) & JWT Tampering',
        isImportant: true,
        kind: 'packet',
        acronym: 'OWASP API',
        fullName: 'SSRF Cloud Pivot, Broken Object Level Auth & Weak JWT',
        osiLayer: 7,
        overview: 'Modern breaches exploit APIs: SSRF tricks backend into calling `169.254.169.254`; BOLA accesses `/api/orders/1002` with Token #1001; JWT flaws accept `alg:none`.',
        specs: [
          { label: 'SSRF (A10)', value: 'Abuses server URL fetch -> internal/metadata pivot' },
          { label: 'BOLA (API1)', value: 'Valid token, wrong resource object_id ownership check missing' },
          { label: 'JWT CHECK', value: 'Pin RS256/ES256, reject alg:none, short exp' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'SSRF FETCH -> INTERNAL METADATA', subtitle: 'POST /fetch {"url":"http://169.254.169.254/latest/..."}', detail: 'Public web app fetches private link-local URL on attacker behalf, leaking IAM keys.', samjho: 'Attacker server se kehta hai "ye URL khol ke dikhao" aur wo URL ghar ke andar ka Cloud secret (`169.254.169.254`) nikal laata hai!', from: 'atk', to: 'srv', linkLabel: 'SSRF -> 169.254.169.254', attack: true, proto: 'SSRF', tone: 'rose', size: '340 B' },
          { title: 'BOLA ENUMERATION -> WAF + SIEM DETECTION', subtitle: '1 IP requests /api/users/1001..1999 in 3 seconds', detail: 'SOC detects sequential high-rate object ID sweeps & impossible JWT issuer/algorithm headers.', samjho: 'Ek token se hazaro alag user IDs hit hote hi WAF/SIEM `BOLA Enumeration` alert fire karta hai!', from: 'fw', to: 'siem', linkLabel: 'WAF Alert: BOLA Sweep', proto: 'API-SOC', tone: 'amber', size: '280 B' },
        ],
      }),
      buildScenario({
        id: 'net81-mixed-web',
        tabLabel: 'Mixed: All Topics (HTTP Request Smuggling + WAF Bypass)',
        isMixed: true,
        kind: 'packet',
        acronym: 'CL.TE WAF',
        fullName: 'HTTP/1.1 CL.TE Smuggling Desync & HTTP/2 End-to-End Defense',
        osiLayer: 7,
        overview: 'Front-end proxy trusts `Content-Length` while backend trusts `Transfer-Encoding: chunked`, letting hidden requests bypass WAF.',
        specs: [
          { label: 'DESYNC', value: 'Front-end (CL) disagrees with Backend (TE) boundary' },
          { label: 'FIX', value: 'Use end-to-end HTTP/2 + reject dual CL+TE headers' },
        ],
        steps: [
          { title: 'AMBIGUOUS CL + TE PAYLOAD', subtitle: 'Proxy forwards chunked trailer as raw bytes to backend', detail: 'Backend treats smuggled suffix as start of next victim request.', samjho: 'Proxy aur Backend message ki lambai alag tarah ginne par ek secret request chhupa kar andar bhej di jati hai!', from: 'c', to: 'r', linkLabel: 'CL + TE Desync Attempt', attack: true, proto: 'CL.TE', tone: 'rose', size: '410 B' },
          { title: 'STRICT RFC HEADER SANITIZATION', subtitle: 'Gateway drops ambiguous CL+TE (400 Bad Request)', detail: 'Enforcing HTTP/2 upstream eliminates Content-Length vs Transfer-Encoding ambiguity.', samjho: 'Dual CL+TE header wahin 400 reject karo aur proxy se backend tak HTTP/2 chalao — smuggling khatam!', from: 'r', to: 's', linkLabel: 'Normalized HTTP/2 Upstream', proto: 'WAF-OK', tone: 'green', size: '180 B' },
        ],
      }),
    ],
  },

  'networking-vol4-ch82': {
    chapterId: 'networking-vol4-ch82',
    scenarios: [
      buildScenario({
        id: 'net82-ja4',
        tabLabel: 'Topic 1: JA3/JA4 Encrypted Fingerprinting & ECH',
        isImportant: true,
        kind: 'packet',
        acronym: 'JA4 / ECH',
        fullName: 'Encrypted Traffic Analysis (JA3/JA4) & Encrypted ClientHello',
        osiLayer: 6,
        overview: 'Even when HTTPS payload is encrypted, ClientHello metadata (TLS version, ciphers, extensions, ALPN) yields a JA4 fingerprint identifying malware vs Chrome.',
        specs: [
          { label: 'JA4', value: 'Sorted, human-readable TLS client fingerprint' },
          { label: 'ECH', value: 'Encrypts SNI inside ClientHello (hides target domain)' },
          { label: 'SOC USE', value: 'Spot Python/CobaltStrike pretending to be Chrome!' },
        ],
        steps: [
          { title: 'INSPECT CLIENTHELLO METADATA', subtitle: 'Extract TLS version + Cipher list + ALPN -> JA4 hash', detail: 'Malware claiming User-Agent "Chrome" still exposes its real TLS stack fingerprint in JA4.', samjho: 'Malware User-Agent fake kar sakta hai, par ClientHello ka JA4 fingerprint pakad leta hai ki asli client Python/Go hai ya Chrome!', from: 'c', to: 'r', linkLabel: 'ClientHello -> JA4 Hash', proto: 'JA4', tone: 'teal', size: '512 B' },
          { title: 'COMPARE AGAINST KNOWN BASELINE', subtitle: 'Unknown JA4 + Rare ASN triggers SOC hunt', detail: 'Analyst correlates JA4 with Destination IP reputation and Zeek conn.log.', samjho: 'Encrypted traffic bina decrypt kiye bhi JA4 aur flow patterns se C2 pakda ja sakta hai!', from: 'r', to: 's', linkLabel: 'JA4 Mismatch -> Hunt', proto: 'ETA-OK', tone: 'amber', size: '256 B' },
        ],
      }),
    ],
  },
};
