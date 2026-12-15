import type { ChapterItem } from '../types/studio';

export interface ProtocolPortRef {
  port: string;
  proto: 'TCP' | 'UDP' | 'TCP/UDP';
  service: string;
  wireshark: string;
  attackSurface: string;
}

export const NETWORKING_PORTS_REF: ProtocolPortRef[] = [
  { port: '20 / 21', proto: 'TCP', service: 'FTP (Data / Control)', wireshark: 'ftp || ftp-data', attackSurface: 'Cleartext credentials, anonymous login, bounce attacks' },
  { port: '22', proto: 'TCP', service: 'SSH / SFTP / SCP', wireshark: 'ssh', attackSurface: 'Brute-force, weak keys, root login enabled' },
  { port: '23', proto: 'TCP', service: 'Telnet', wireshark: 'telnet', attackSurface: 'Unencrypted keystrokes & passwords visible in PCAP' },
  { port: '25 / 587', proto: 'TCP', service: 'SMTP / Submission', wireshark: 'smtp', attackSurface: 'Open relay, phishing spoofing (needs SPF/DKIM/DMARC)' },
  { port: '53', proto: 'TCP/UDP', service: 'DNS', wireshark: 'dns', attackSurface: 'DNS tunneling, NXDOMAIN DGA C2, cache poisoning, zone transfer AXFR (TCP)' },
  { port: '67 / 68', proto: 'UDP', service: 'DHCP (Server / Client)', wireshark: 'dhcp', attackSurface: 'Rogue DHCP server, DHCP starvation (needs DHCP Snooping)' },
  { port: '69', proto: 'UDP', service: 'TFTP', wireshark: 'tftp', attackSurface: 'No authentication; router/switch config & PXE theft' },
  { port: '80', proto: 'TCP', service: 'HTTP', wireshark: 'http', attackSurface: 'Cleartext sessions, SQLi/XSS, credential sniffing' },
  { port: '88', proto: 'TCP/UDP', service: 'Kerberos', wireshark: 'kerberos', attackSurface: 'AS-REP roasting, Kerberoasting, Golden/Silver tickets' },
  { port: '123', proto: 'UDP', service: 'NTP', wireshark: 'ntp', attackSurface: 'monlist DDoS amplification, log timestamp drift evasion' },
  { port: '161 / 162', proto: 'UDP', service: 'SNMP / Trap', wireshark: 'snmp', attackSurface: 'SNMPv1/v2c public/private community string leaks' },
  { port: '389 / 636', proto: 'TCP', service: 'LDAP / LDAPS', wireshark: 'ldap', attackSurface: 'Cleartext directory bind (389), enumeration, relay' },
  { port: '443', proto: 'TCP', service: 'HTTPS (TLS)', wireshark: 'tls || tls.handshake', attackSurface: 'Expired certs, TLS 1.0/1.1 downgrade, SNI inspection' },
  { port: '445', proto: 'TCP', service: 'SMB', wireshark: 'smb2', attackSurface: 'SMBv1 EternalBlue, NTLM relay, anonymous share enum' },
  { port: '514', proto: 'UDP', service: 'Syslog', wireshark: 'syslog', attackSurface: 'Unencrypted log injection / spoofing' },
  { port: '3389', proto: 'TCP/UDP', service: 'RDP', wireshark: 'rdp', attackSurface: 'Brute-force, BlueKeep, credential theft if exposed to WAN' },
];

export const WIRESHARK_FILTERS_REF = [
  { filter: 'ip.addr == 192.168.1.50', meaning: 'Show packets where either source or destination IP is 192.168.1.50' },
  { filter: 'tcp.flags.syn == 1 && tcp.flags.ack == 0', meaning: 'Spot TCP initial SYN packets (great for detecting port scans / SYN floods)' },
  { filter: 'tcp.flags.reset == 1', meaning: 'Spot RST packets (closed ports, firewall active reject, session kill)' },
  { filter: 'dns.qry.name contains "evil"', meaning: 'Find suspicious DNS lookups containing substring "evil"' },
  { filter: 'http.request.method == "POST"', meaning: 'Isolate HTTP form submissions, logins, or uploads' },
  { filter: 'tls.handshake.type == 1', meaning: 'Capture TLS ClientHello (contains SNI hostname even when payload is encrypted)' },
  { filter: 'arp.duplicate-address-detected', meaning: 'Detect potential ARP spoofing / IP conflict on LAN' },
  { filter: 'icmp && ip.ttl < 5', meaning: 'Inspect traceroute hops or expired packets' },
];

export const NETWORKING_CHAPTERS: ChapterItem[] = [
  {
    id: 'net-vol1-foundations',
    trackId: 'networking',
    volumeOrPart: 'Vol 1: Foundations (Ch 1–6)',
    code: 'Ch 1–6',
    title: 'How Networks Work, OSI/TCP-IP, Frames, MAC & ARP',
    subtitle: 'What really happens when you open a website: encapsulation, Ethernet L2 hops, ARP & switching.',
    bookPages: 'Vol 1 • pp. 1–68',
    recommendedWorkbench: 'net-topology',
    workbenchPresetLabel: 'Open Topology & Packet Studio',
    workbenchPreset: { scenario: 'normal', layer: 'L2' },
    keyTools: ['arp -a', 'ip neigh', 'ping', 'tracert', 'Wireshark'],
    steps: [
      {
        num: '01',
        title: 'Home Network vs Outside Internet',
        practicalTakeaway:
          'Every packet starts on your LAN segment (switch/router). Private IPs (192.168.x.x, 10.x.x.x) never travel directly on the public Internet without NAT at your border router.',
        samjho:
          'Ghar ka kamra (LAN) aur bahar ki duniya (WAN) ke beech Gateway Router ek security guard hai — andar ke private naam bahar nahi jaate!',
        commandOrSnippet: 'ipconfig /all    # Windows\nip addr show     # Linux',
        tryIt: {
          id: 'try-wan',
          label: 'Break the WAN Link',
          prompt: 'Toggle "WAN Unplugged" in Topology Studio to see why local LAN pings work while Internet fails.',
          actionHint: 'Select WAN Unplugged inside Topology Studio.',
        },
      },
      {
        num: '02',
        title: 'L2 MAC Changes Every Hop — L3 IP Stays End-to-End',
        practicalTakeaway:
          'Ethernet headers (Src/Dst MAC) are stripped and rewritten at every router hop. Meanwhile, Src/Dst IP (without NAT) identifies the true endpoints from source to server.',
        samjho:
          'Train ticket (L3 IP) Delhi se Mumbai same rehta hai, par har station par engine/cab (L2 MAC) badalta hai.',
        commandOrSnippet: 'arp -a                 # View IP-to-MAC cache\nip neigh show          # Linux neighbor table',
        tryIt: {
          id: 'try-arp',
          label: 'Inject ARP Spoofing',
          prompt: 'Turn on "ARP Spoofing MitM" to watch the attacker intercept frames between Laptop and Router.',
          actionHint: 'Click ARP Spoofing in the What-If Toggles.',
        },
      },
      {
        num: '03',
        title: 'Encapsulation & Decapsulation Down the Stack',
        practicalTakeaway:
          'Sender wraps Application Data -> +TCP Header (Segment) -> +IP Header (Packet) -> +Ethernet Header & FCS (Frame) -> Physical bits on wire.',
        commandOrSnippet: 'tshark -i eth0 -Y "http || dns" -V',
      },
    ],
    quiz: [
      {
        id: 'nq-1',
        question: 'When a packet crosses a router from your LAN to a remote server, which header is rewritten at every router hop?',
        options: ['L3 Source & Destination IP', 'L2 Source & Destination MAC', 'L4 TCP Sequence Number', 'L7 HTTP Host Header'],
        correctIndex: 1,
        explanation: 'L2 MAC addresses only have local segment scope, so each router strips the old Ethernet frame and creates a new L2 frame for the next hop.',
        bookRef: 'Vol 1 Ch 4–5',
      },
      {
        id: 'nq-2',
        question: 'Which protocol resolves an IPv4 address (e.g., 192.168.1.1) into its local MAC address on an Ethernet LAN?',
        options: ['DNS', 'ICMP', 'ARP', 'DHCP'],
        correctIndex: 2,
        explanation: 'ARP (Address Resolution Protocol) broadcasts "Who has IP X?" on the LAN to learn the corresponding MAC address.',
        bookRef: 'Vol 1 Ch 5',
      },
    ],
  },
  {
    id: 'net-vol1-subnetting',
    trackId: 'networking',
    volumeOrPart: 'Vol 1: IPv4, Subnetting & IPv6 (Ch 7–9)',
    code: 'Ch 7–9',
    title: 'IPv4 Addressing, Subnetting, VLSM, Wildcards & IPv6',
    subtitle: 'Fast mental subnet math (256 - mask), Local vs Remote ANDing, VLSM sizing & EUI-64.',
    bookPages: 'Vol 1 • pp. 69–120',
    recommendedWorkbench: 'net-subnet',
    workbenchPresetLabel: 'Open Subnet & IPv6 Lab',
    workbenchPreset: { ip: '192.168.10.42', cidr: 26 },
    keyTools: ['256 - mask', 'ANDing', 'VLSM', 'Wildcard Mask', 'IPv6 :: compression'],
    steps: [
      {
        num: '01',
        title: 'Block Size Shortcut (256 - Interesting Octet)',
        practicalTakeaway:
          'For /26 (255.255.255.192), block size = 256 - 192 = 64. Subnets jump by 64: .0, .64, .128, .192. Usable hosts = 2^(32-CIDR) - 2 = 62.',
        samjho:
          'Bas 256 me se mask ka octet ghatao (256 - 192 = 64) — har 64 ke gap par naya subnet start hota hai!',
        commandOrSnippet: 'CIDR /26 => Mask 255.255.255.192 => Block 64\n192.168.10.42 falls in 192.168.10.0 - .63 (Broadcast .63)',
        tryIt: {
          id: 'try-subnet',
          label: 'Test /26 & /28 Live',
          prompt: 'Enter 192.168.10.42/26 in Subnet Lab to see binary bitmask, network ID, usable range, and broadcast.',
          actionHint: 'Adjust the CIDR slider from /24 to /30.',
        },
      },
      {
        num: '02',
        title: 'Bitwise ANDing: Direct Send vs Default Gateway',
        practicalTakeaway:
          'Your OS computes (MyIP & Mask) vs (TargetIP & Mask). If equal -> same subnet (ARP target directly). If different -> send frame to Default Gateway MAC.',
        commandOrSnippet: 'My IP:  192.168.1.10 /24 -> Net: 192.168.1.0\nTarget: 192.168.2.10 /24 -> Net: 192.168.2.0 (Use Gateway!)',
      },
      {
        num: '03',
        title: 'Wildcard Masks for ACLs & IPv6 Compression',
        practicalTakeaway:
          'Wildcard = 255.255.255.255 - SubnetMask (0 = must match, 1 = ignore). In IPv6, drop leading zeros per hextet and collapse ONE longest run of all-zero hextets to ::.',
        commandOrSnippet: 'Mask 255.255.255.192 => Wildcard 0.0.0.63\n2001:0db8:0000:0000:0000:ff00:0042:8329 => 2001:db8::ff00:42:8329',
      },
    ],
    quiz: [
      {
        id: 'nq-3',
        question: 'For IP 10.20.30.70/26, what is the Broadcast address of its subnet?',
        options: ['10.20.30.63', '10.20.30.127', '10.20.30.255', '10.20.30.95'],
        correctIndex: 1,
        explanation: '/26 has block size 64 (.0, .64, .128). IP .70 is inside .64–.127, so Network = .64 and Broadcast = .127.',
        bookRef: 'Vol 1 Ch 8',
      },
      {
        id: 'nq-4',
        question: 'What is the ACL wildcard mask corresponding to subnet mask 255.255.255.240 (/28)?',
        options: ['0.0.0.15', '0.0.0.16', '0.0.0.31', '0.0.0.240'],
        correctIndex: 0,
        explanation: '255 - 240 = 15, so wildcard mask is 0.0.0.15.',
        bookRef: 'Vol 1 Ch 8 / Vol 2 Ch 43',
      },
    ],
  },
  {
    id: 'net-vol1-transport',
    trackId: 'networking',
    volumeOrPart: 'Vol 1: Transport, MTU & NAT (Ch 10–14 & 42)',
    code: 'Ch 10–14',
    title: 'TCP Handshake, Flow Control, IP Fragmentation & NAT/PAT',
    subtitle: 'Seq/Ack math, SYN scans vs full connect, MSS/MTU fragmentation offsets & PAT translations.',
    bookPages: 'Vol 1 • pp. 121–178',
    recommendedWorkbench: 'net-tcp',
    workbenchPresetLabel: 'Open TCP / MTU / NAT Lab',
    keyTools: ['SYN / SYN-ACK / ACK', 'ss -tunap', 'netstat -ano', 'MTU 1500', 'nmap -sS'],
    steps: [
      {
        num: '01',
        title: 'TCP 3-Way Handshake & Seq/Ack Accounting',
        practicalTakeaway:
          'SYN (and FIN) flags consume 1 sequence number logically! Client sends SYN(seq=C) -> Server SYN-ACK(seq=S, ack=C+1) -> Client ACK(seq=C+1, ack=S+1).',
        samjho:
          'Call lagane se pehle "Hello (SYN) -> Haan sun raha hoon (SYN-ACK) -> Theek hai baat shuru (ACK)". SYN scan me attacker aakhri ACK bhejta hi nahi!',
        commandOrSnippet: 'Client -> SYN     seq=1000\nServer -> SYN-ACK seq=5000 ack=1001\nClient -> ACK     seq=1001 ack=5001',
        tryIt: {
          id: 'try-tcp',
          label: 'Step Through SYN -> FIN',
          prompt: 'Send an interactive 3-Way Handshake or trigger a Half-Open SYN Scan inside the TCP Lab.',
          actionHint: 'Click Step Handshake or Simulate SYN Scan.',
        },
      },
      {
        num: '02',
        title: 'MTU, MSS & 8-Byte IP Fragment Offsets',
        practicalTakeaway:
          'Standard Ethernet MTU = 1500B (IP header 20B + TCP header 20B => MSS = 1460B). Fragment payload lengths must be multiples of 8 bytes because Fragment Offset counts 8-byte blocks.',
        commandOrSnippet: 'ping -f -l 1472 8.8.8.8   # Windows Path MTU test (1472 + 28 ICMP/IP = 1500)',
      },
      {
        num: '03',
        title: 'PAT (Port Address Translation) & 5-Tuple',
        practicalTakeaway:
          'Home routers rewrite Private Src IP:Port -> Public WAN IP:UniqueHighPort and track sessions in a NAT table keyed by (Proto, SrcIP, SrcPort, DstIP, DstPort).',
      },
    ],
    quiz: [
      {
        id: 'nq-5',
        question: 'If Client sends SYN with Seq = 400 and Server responds with SYN-ACK where Server ISN = 900, what Ack number does Server send?',
        options: ['400', '401', '901', '1300'],
        correctIndex: 1,
        explanation: 'The SYN flag consumes 1 logical sequence number, so the server expects byte 401 next (Ack = 401).',
        bookRef: 'Vol 1 Ch 11',
      },
    ],
  },
  {
    id: 'net-vol1-routing-switch',
    trackId: 'networking',
    volumeOrPart: 'Vol 1: Routing, VLANs & Wi-Fi (Ch 15–21)',
    code: 'Ch 15–21',
    title: 'Routing Tables, VLAN 802.1Q Trunks, STP & Wireless Security',
    subtitle: 'Longest Prefix Match, trunk tagging attacks, dBm/SNR & WPA2 vs WPA3 SAE.',
    bookPages: 'Vol 1 • pp. 179–239',
    recommendedWorkbench: 'net-topology',
    workbenchPresetLabel: 'Explore VLAN / Wi-Fi Scenarios',
    workbenchPreset: { scenario: 'guest_isolation', layer: 'L2' },
    keyTools: ['ip route', '802.1Q VLAN', 'WPA3-SAE', '802.1X RADIUS', 'DAI / DHCP Snooping'],
    steps: [
      {
        num: '01',
        title: 'Longest Prefix Match Always Wins',
        practicalTakeaway:
          'Among matching routes in a routing table, the router picks the most specific prefix (/28 beats /24 beats /16 beats 0.0.0.0/0 default route).',
        commandOrSnippet: 'ip route show\nroute print',
      },
      {
        num: '02',
        title: 'Guest Wi-Fi Isolation & Evil Twin Detection',
        practicalTakeaway:
          'AP Client Isolation blocks L2 peer-to-peer traffic inside the same SSID. WPA3 uses SAE (Dragonfly) to defeat offline dictionary cracks that plague WPA2-PSK 4-way handshakes.',
        tryIt: {
          id: 'try-rogue',
          label: 'Simulate Rogue AP / Guest Isolation',
          prompt: 'Toggle Guest Isolation or Rogue AP in Topology Studio to inspect lateral movement risk.',
          actionHint: 'Test Guest Isolation & Rogue AP toggles.',
        },
      },
    ],
    quiz: [
      {
        id: 'nq-6',
        question: 'A packet to 10.5.1.20 matches routes 10.0.0.0/8, 10.5.0.0/16, and 10.5.1.0/26. Which route does the router choose?',
        options: ['10.0.0.0/8 (lowest metric)', '10.5.0.0/16', '10.5.1.0/26 (longest prefix)', 'Load-balanced across all three'],
        correctIndex: 2,
        explanation: 'Routing always selects the Longest Prefix Match (/26 is most specific) first before comparing AD or metric.',
        bookRef: 'Vol 1 Ch 15',
      },
    ],
  },
  {
    id: 'net-vol2-services',
    trackId: 'networking',
    volumeOrPart: 'Vol 2: Services, Discovery & TLS (Ch 22–34)',
    code: 'Ch 22–34',
    title: 'DNS, DHCP DORA, HTTP/TLS, Email Auth & Discovery Protocols',
    subtitle: 'DNS resolution & tunneling, DHCP spoofing, TLS 1.3 handshake, SPF/DKIM/DMARC & SMB/LDAP.',
    bookPages: 'Vol 2 • pp. 1–225',
    recommendedWorkbench: 'net-defence',
    workbenchPresetLabel: 'Open DNS, Ports & Filter Lab',
    workbenchPreset: { tab: 'dns-syslog' },
    keyTools: ['dig +trace', 'nslookup', 'openssl s_client', 'curl -Iv', 'SPF/DKIM/DMARC'],
    steps: [
      {
        num: '01',
        title: 'DHCP DORA & Security Controls',
        practicalTakeaway:
          'Discover (Client Broadcast) -> Offer (Server) -> Request (Client Broadcast) -> Acknowledge (Server). Enable DHCP Snooping so untrusted switch ports drop Rogue DHCP Offers.',
        commandOrSnippet: 'dhclient -v eth0\nipconfig /release && ipconfig /renew',
      },
      {
        num: '02',
        title: 'Email Security Triad: SPF + DKIM + DMARC',
        practicalTakeaway:
          'SPF lists authorized sending IPs; DKIM adds a cryptographic signature header; DMARC enforces alignment and policy (none/quarantine/reject) on spoofs.',
        commandOrSnippet: 'dig TXT example.com\ndig TXT _dmarc.example.com',
      },
      {
        num: '03',
        title: 'TLS 1.3 Speed & Forward Secrecy (ECDHE)',
        practicalTakeaway:
          'TLS 1.3 cuts the handshake to 1-RTT and mandates ephemeral key exchange (ECDHE) so past captures cannot be decrypted even if the server private key leaks later.',
        commandOrSnippet: 'openssl s_client -connect example.com:443 -tls1_3',
      },
    ],
    quiz: [
      {
        id: 'nq-7',
        question: 'Which DNS query shows whether a domain authorizes a sending mail server IP?',
        options: ['MX record', 'PTR record', 'SPF (TXT record)', 'SRV record'],
        correctIndex: 2,
        explanation: 'SPF is published as a TXT record listing authorized IP ranges/hosts allowed to send mail for the domain.',
        bookRef: 'Vol 2 Ch 28',
      },
    ],
  },
  {
    id: 'net-vol2-defence',
    trackId: 'networking',
    volumeOrPart: 'Vol 2: Firewalls, ACLs, VPN & Zero Trust (Ch 35–46)',
    code: 'Ch 35–46',
    title: 'ACLs, Stateful Firewalls, DMZ, IPsec VPN, Syslog & Zero Trust',
    subtitle: 'Top-down first-match rule evaluation, implicit deny, IKEv2/ESP, Leaf-Spine & DAI/IPSG.',
    bookPages: 'Vol 2 • pp. 226–447',
    recommendedWorkbench: 'net-defence',
    workbenchPresetLabel: 'Open Firewall ACL & Syslog Lab',
    workbenchPreset: { tab: 'firewall' },
    keyTools: ['ACL Top-Down', 'Stateful Conntrack', 'DMZ', 'Syslog PRI', 'IPsec ESP'],
    steps: [
      {
        num: '01',
        title: 'ACLs Evaluate Top-Down & End With Implicit Deny',
        practicalTakeaway:
          'The FIRST matching rule wins! Putting a broad permit before a specific deny shadows the deny rule. Stateless ACLs require explicit return rules; Stateful firewalls track Established/Related.',
        samjho:
          'Gatekeeper list upar se neeche padhta hai — pehli match hone wali line par decision final! Shadowed rule kabhi check hi nahi hoti.',
        commandOrSnippet: 'Syslog PRI = (Facility * 8) + Severity\nExample: PRI <38> => 38/8 = 4 (auth), 38%8 = 6 (info)',
        tryIt: {
          id: 'try-acl',
          label: 'Detect Shadowed Firewall Rule',
          prompt: 'Send a test packet against the editable ACL rules in Firewall Lab to watch rule evaluation trace.',
          actionHint: 'Move Permit Any above Deny SSH and test packet.',
        },
      },
      {
        num: '02',
        title: 'VPNs: IKEv2 Negotiates Keys, ESP Protects Data',
        practicalTakeaway:
          'IPsec IKEv2 (UDP 500/4500 NAT-T) authenticates peers and derives symmetric keys; ESP (IP Protocol 50) encrypts and authenticates packet payloads.',
      },
      {
        num: '03',
        title: 'L2 Switch Defence & Zero Trust Microsegmentation',
        practicalTakeaway:
          'Switch hardening stack: Port Security -> DHCP Snooping (builds binding DB) -> Dynamic ARP Inspection (DAI) -> IP Source Guard (IPSG). Zero Trust verifies every request continuously.',
      },
    ],
    quiz: [
      {
        id: 'nq-8',
        question: 'A Syslog message has PRI <134>. Using PRI = Facility * 8 + Severity, what are Facility and Severity?',
        options: ['Facility 16 (local0), Severity 6 (info)', 'Facility 13, Severity 4', 'Facility 1, Severity 34', 'Facility 4 (auth), Severity 2'],
        correctIndex: 0,
        explanation: '134 / 8 = 16 remainder 6 => Facility 16 (local0) and Severity 6 (Informational).',
        bookRef: 'Vol 2 Ch 24',
      },
    ],
  },
];
