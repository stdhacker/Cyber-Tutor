import type { TopicWidgetConfig } from '../../../types/learning';

export const VOL2_WIDGETS: Record<string, TopicWidgetConfig> = {
  // Ch 22
  'v2-c22-dns': {
    primitive: 'sequence-ladder',
    actors: ['Client Stub', 'Recursive Resolver', 'Root / TLD / Auth'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'Client Stub', to: 'Recursive Resolver', label: 'A? app.example.com (RD=1)', detail: 'Host checks OS cache/hosts first, then asks local Recursive Resolver (8.8.8.8 / ISP).', insight: 'If cached within TTL, Resolver answers in 1ms without touching the Root servers!', tone: 'blue', droppable: true },
      { stepNo: 2, from: 'Recursive Resolver', to: 'Root / TLD / Auth', label: 'Iterative: Ask Root -> Referral to .com TLD', detail: 'Root replies iteratively: "Ask the .com TLD nameservers".', insight: 'Root DNS does NOT know individual IPs — it delegates to TLD (.com/.org/.in).', tone: 'amber' },
      { stepNo: 3, from: 'Recursive Resolver', to: 'Root / TLD / Auth', label: 'Ask TLD -> Ask Authoritative -> 93.184.216.34 (TTL=300)', detail: 'Authoritative NS returns exact A record with TTL 300s.', insight: 'Resolver caches 93.184.216.34 for 300s and replies cleanly to Client.', tone: 'green' },
    ],
  },
  'v2-c22-dhcp': {
    primitive: 'sequence-ladder',
    actors: ['New Client', 'Broadcast LAN', 'Legit DHCP / Rogue'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'New Client', to: 'Broadcast LAN', label: 'D — DHCP Discover (0.0.0.0 -> 255.255.255.255)', detail: 'Client has no IP yet; broadcasts UDP 68 -> 67 looking for any DHCP server.', insight: 'DORA: Discover, Offer, Request, Acknowledge — all before TCP/IP begins!', tone: 'blue' },
      { stepNo: 2, from: 'Legit DHCP / Rogue', to: 'New Client', label: 'O — DHCP Offer (IP 192.168.1.55, GW, DNS)', detail: 'Both legit DHCP and any Rogue DHCP reply with IP + Default Gateway + DNS options.', insight: 'Without Switch DHCP Snooping, whichever Offer arrives first wins — letting Rogue DHCP hijack DNS/GW!', tone: 'amber', droppable: true, dropOutcome: 'If Offer fails -> Windows falls back to 169.254.x.x APIPA link-local!' },
      { stepNo: 3, from: 'New Client', to: 'Broadcast LAN', label: 'R — DHCP Request (Accepts chosen server IP)', detail: 'Broadcast tells all DHCP servers which Offer was selected so rejected ones keep leases.', insight: 'Client still broadcasts Request so other servers cleanly free reserved offers.', tone: 'blue' },
      { stepNo: 4, from: 'Legit DHCP / Rogue', to: 'New Client', label: 'A — DHCP ACK (Lease Timer Starts)', detail: 'Server finalizes lease (renews at T1 = 50% of lease duration).', insight: 'Record DHCP MAC <-> IP leases for SOC NAT attribution later!', tone: 'green' },
    ],
  },
  'v2-c22-ntp': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Synchronized Stratum NTPv4 Logs',
    rightTitle: 'Unsynced Clock Skew (SOC Correlation Breaks!)',
    attackToggleLabel: 'Simulate +7m 14s Clock Drift on Proxy Server',
    normalExplanation: 'NTP UDP 123 aligns Firewall, Proxy, DHCP & AD in UTC within milliseconds so incident timelines match cleanly.',
    attackExplanation: 'CLOCK SKEW TRAP: Proxy logs timestamp an exploit 7 minutes BEFORE firewall logs show the TCP connection — corrupting IR attribution!',
    defaultLeftGauges: [
      { label: 'Cross-Log Incident Timeline Accuracy', normalPct: 99, attackPct: 22, limitNote: 'Always enforce NTP + store SIEM events in UTC!' },
    ],
  },
  'v2-c22-snmp': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'SNMPv3 Poll (UDP 161 AuthPriv)',
    rightTitle: 'Syslog Event Stream (UDP 514 / TLS 6514)',
    attackToggleLabel: 'Compare SNMPv1/v2c Public Leak vs Push Telemetry',
    normalExplanation: 'SNMPv3 encrypts manager polling (`authPriv`) for router interface counters; Syslog pushes instant security alerts to SIEM.',
    attackExplanation: 'LEGACY SNMPv1/v2c: Uses cleartext `public`/`private` community strings — attackers read full switch routing tables & write configs!',
    defaultLeftGauges: [
      { label: 'Credential Exposure Risk (v2c Community vs v3 AuthPriv)', normalPct: 4, attackPct: 95, limitNote: 'Disable SNMPv1/v2c `public`/`private`; prefer Syslog over TLS 6514' },
    ],
  },

  // Ch 23 (Previously Missing!)
  'v2-c23-ports': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'port-vs-proto',
        label: 'Check Non-Standard Port Trap',
        query: 'Firewall sees TCP DST Port 443 -> Is payload GUARANTEED to be HTTPS?',
        insight: 'NEVER judge traffic by port number alone! Malware tunnels C2 shells, SSH, or SOCKS proxies over Port 443/80 to bypass naive port-only rules (Zeek/DPI checks protocol magic bytes!).',
        columns: ['Dst Port', 'Assumed App', 'Actual Zeek DPI Payload', 'SOC Verdict'],
        rows: [
          { cells: ['TCP 443', 'HTTPS Web', 'TLS 1.3 + Legit Cert', 'Benign HTTPS'], status: 'hit' },
          { cells: ['TCP 443', 'HTTPS Web', 'SSH-2.0-OpenSSH Banner!', 'C2 SSH Tunnel Over 443!'], status: 'warn' },
          { cells: ['TCP 8080', 'Alt Web', 'Meterpreter Raw Shell', 'Suspicious Custom Protocol!'], status: 'warn' },
        ],
      },
    ],
  },
  'v2-c23-disc': {
    primitive: 'sequence-ladder',
    actors: ['Windows Victim', 'LAN Broadcast/Multicast', 'Attacker (Responder)'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'Windows Victim', to: 'LAN Broadcast/Multicast', label: 'LLMNR (UDP 5355) / NBT-NS (UDP 137): Where is `filsrv`?', detail: 'DNS fails a typo share lookup, so Windows falls back to unauthenticated LAN broadcast/multicast.', insight: 'CDP/LLDP expose switch model/VLANs at L2; LLMNR/mDNS ask the whole LAN for names!', tone: 'amber' },
      { stepNo: 2, from: 'Attacker (Responder)', to: 'Windows Victim', label: 'Spoofed Reply: "I am `filsrv`! Send SMB Login"', detail: 'Attacker answers the multicast question first.', insight: 'Victim automatically attempts SMB auth -> Attacker steals NetNTLMv2 hash offline!', tone: 'red', droppable: true, dropOutcome: 'Fix: Disable LLMNR & NetBIOS via GPO + restrict CDP/LLDP to uplink ports only!' },
    ],
  },

  // Ch 24
  'v2-c24-http': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'req', name: 'Request Line', bitsOrBytes: 'Line 1', value: 'GET /api/user?id=5 HTTP/1.1', role: 'Method + Request-Target URI + Version.' },
      { id: 'host', name: 'Host Header', bitsOrBytes: 'Required 1.1', value: 'portal.corp.local', role: 'Identifies virtual server host sharing the same IP.', securityNote: 'Untrusted Host headers enable Password Reset Poisoning & Cache Poisoning!' },
      { id: 'ua', name: 'User-Agent & Auth', bitsOrBytes: 'Headers', value: 'Mozilla/5.0 | Bearer...', role: 'Client fingerprint & authorization tokens.' },
      { id: 'cl', name: 'Body Delimiter', bitsOrBytes: 'CL / TE', value: 'Content-Length: 42', role: 'Blank CRLF line ends headers; Content-Length/Transfer-Encoding bounds payload.' },
    ],
  },
  'v2-c24-cache': {
    primitive: 'sequence-ladder',
    actors: ['Browser Cache', 'CDN Proxy', 'Origin Server'],
    messages: [
      { stepNo: 1, from: 'Browser Cache', to: 'Origin Server', label: 'GET /logo.png -> 200 OK (ETag: "v4", Cache-Control: max-age=3600)', detail: 'Origin supplies ETag fingerprint and public/private cache lifetime.', insight: 'NEVER set `Cache-Control: public` on authenticated `/profile` responses — CDNs may cache private user data!', tone: 'blue' },
      { stepNo: 2, from: 'Browser Cache', to: 'Origin Server', label: 'Revalidate: If-None-Match: "v4" -> 304 Not Modified', detail: 'Origin checks ETag; returns lightweight 304 with ZERO body bytes.', insight: 'ETag validation cuts bandwidth while guaranteeing fresh resources cleanly.', tone: 'green' },
    ],
  },
  'v2-c24-auth': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: '401 Unauthorized (Identity Missing)',
    rightTitle: '403 Forbidden (Logged In, Access Denied)',
    attackToggleLabel: 'Compare Unauthenticated vs Insufficient Privilege',
    normalExplanation: '401 (`WWW-Authenticate` challenge) means missing, expired, or invalid credentials — server does not know who you are yet.',
    attackExplanation: '403 means server ALREADY authenticated your identity, checks your role/ACL, and explicitly forbids access (e.g., standard user calling `/admin`).',
    defaultLeftGauges: [
      { label: 'Identity Verified Before Rejection?', normalPct: 0, attackPct: 100, limitNote: '401 = Who are you? | 403 = I know you, Permission Denied!' },
    ],
  },

  // Ch 25
  'v2-c25-tls': {
    primitive: 'sequence-ladder',
    actors: ['Client Browser', 'TLS Proxy / Observer', 'HTTPS Server'],
    supportsObserverToggle: true,
    messages: [
      { stepNo: 1, from: 'Client Browser', to: 'HTTPS Server', label: 'TLS 1.3 ClientHello + KeyShare (X25519) + SNI', detail: 'Client guesses ECDHE curve upfront — cuts TLS 1.2 2-RTT handshake in half to 1-RTT!', insight: 'All handshake steps after ServerHello are encrypted cleanly in TLS 1.3!', observerView: 'CLEARTEXT VISIBLE: Server Name (SNI), Cipher List (JA3/JA4), ALPN', tone: 'blue' },
      { stepNo: 2, from: 'HTTPS Server', to: 'Client Browser', label: 'ServerHello + Encrypted Cert + Finished', detail: 'Server completes ECDHE shared key immediately -> sends signed X.509 cert encrypted!', insight: 'Forward Secrecy (ECDHE): even leaking the server private key later cannot decrypt old PCAPs!', observerView: 'ENCRYPTED CERTIFICATE (TLS 1.3 hides server cert from passive sniffers!)', tone: 'green' },
    ],
  },
  'v2-c25-pki': {
    primitive: 'split-compare',
    mode: 'pki-chain',
    leftTitle: 'PKI Trust Chain',
    rightTitle: 'Browser Validation',
    attackToggleLabel: 'Break Trust Chain',
    normalExplanation: 'All links valid.',
    attackExplanation: 'Chain broken.',
    defaultLeftGauges: [],
    pkiLinks: [
      { id: 'root', label: '1. Trusted Root CA (OS Store)', detail: 'Self-signed anchor installed locally on Windows/Linux/Browser.', status: 'valid' },
      { id: 'inter', label: '2. Intermediate Issuing CA', detail: 'Signed by Root CA (isolates Root private key offline safely).', status: 'valid' },
      { id: 'leaf', label: '3. Leaf Site Cert (SAN + Date)', detail: 'Signed by Intermediate; Subject Alternative Name MUST match URL domain + Valid NotAfter date + OCSP not revoked.', status: 'valid' },
    ],
  },
  'v2-c25-mtls': {
    primitive: 'sequence-ladder',
    actors: ['API Microservice Client', 'Server Endpoint'],
    messages: [
      { stepNo: 1, from: 'API Microservice Client', to: 'Server Endpoint', label: 'Standard TLS Check: Verify Server Cert', detail: 'Client confirms Server identity via CA.', insight: 'Standard HTTPS verifies ONLY the Server identity to the Client.', tone: 'blue' },
      { stepNo: 2, from: 'Server Endpoint', to: 'API Microservice Client', label: 'CertificateRequest -> Client Sends Signed Client Cert!', detail: 'Server demands cryptographic Client Certificate + CertificateVerify proof.', insight: 'Mutual TLS (mTLS): BOTH sides prove X.509 identity — ideal for Zero-Trust APIs & service meshes!', tone: 'green' },
    ],
  },
  'v2-c25-proxy': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Browser -> Corp Proxy', role: 'TLS Session #1', srcMac: 'PC', dstMac: 'PRX', srcIp: '10.1.1.5', dstIp: 'Proxy:8080', ttl: 64, changedFields: [], note: 'Signed using Corp Internal Root CA -> Proxy decrypts & scans payload for DLP/malware!' },
      { hop: 'Corp Proxy -> External Site', role: 'TLS Session #2', srcMac: 'PRX', dstMac: 'ISP', srcIp: '203.0.113.5', dstIp: '93.184.216.34', ttl: 63, changedFields: ['srcMac', 'dstMac', 'srcIp', 'ttl'], note: 'Proxy re-encrypts upstream using real external Public CA — BYOD/Pinned apps fail if Internal CA untrusted.' },
    ],
  },

  // Ch 26
  'v2-c26-relay': {
    primitive: 'sequence-ladder',
    actors: ['Sender MUA', 'Sender MTA -> MX', 'Recipient IMAP / POP3'],
    messages: [
      { stepNo: 1, from: 'Sender MUA', to: 'Sender MTA -> MX', label: 'SMTP Submission (Port 587 STARTTLS)', detail: 'Mail client authenticates to outgoing Mail Submission Agent.', insight: 'Port 587/465 = User submission (Auth needed); Port 25 = Server-to-Server relay.', tone: 'blue' },
      { stepNo: 2, from: 'Sender MTA -> MX', to: 'Recipient IMAP / POP3', label: 'DNS MX Lookup -> Server-to-Server SMTP (25)', detail: 'Finds target domain MX record and relays message cleanly.', insight: 'IMAP 993 keeps folders synced across devices; POP3 995 downloads locally.', tone: 'green' },
    ],
  },
  'v2-c26-auth': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '203.0.113.9', dstPort: '25' },
    testPackets: [
      { label: 'Legit Mail (SPF+DKIM+Aligned)', pkt: { proto: 'TCP', src: '198.51.100.5', dstPort: '25' } },
      { label: 'Spoofed Phish (`+all` / No Align)', pkt: { proto: 'TCP', src: '203.0.113.9', dstPort: '25' } },
    ],
    rules: [
      { id: 'SPF', action: 'ALLOW', proto: 'TCP', src: '198.51.100.5', dstPort: '25', note: '1. SPF checks Sender IP matches DNS TXT v=spf1 record' },
      { id: 'DKIM', action: 'ALLOW', proto: 'TCP', src: '198.51.100.5', dstPort: '25', note: '2. DKIM verifies RSA body/header signature stays untampered' },
      { id: 'DMARC', action: 'DENY', proto: 'TCP', src: 'ANY', dstPort: '25', note: '3. DMARC enforces Header From alignment (`p=reject` stops spoof!)' },
    ],
  },
  'v2-c26-phish': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Display Header (Bottom-Most Origin)', role: 'True Attacker Hop', srcMac: 'Unknown', dstMac: 'MTA1', srcIp: '198.51.100.77', dstIp: '10.1.0.25', ttl: 52, changedFields: ['srcIp'], note: 'READ RECEIVED HEADERS BOTTOM-UP! Attacker can forge top Display `From: CEO`, NEVER trusted bottom relay IP!' },
      { hop: 'Corp MX Gateway (Top Header)', role: 'Trusted Boundary', srcMac: 'FW', dstMac: 'EXCH', srcIp: '198.51.100.77', dstIp: '10.1.0.25', ttl: 63, changedFields: ['ttl'], note: 'Look at `Authentication-Results: spf=fail dmarc=fail` written by YOUR trusted gateway!' },
    ],
  },

  // Ch 27
  'v2-c27-ssh': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'SSH (Port 22 Encrypted + Host Key)',
    rightTitle: 'Telnet (Port 23 Cleartext)',
    attackToggleLabel: 'Sniff Admin Session on Shared Wire',
    defenseToggleLabel: 'Require Ed25519 Keys + Known_Hosts TOFU Check',
    normalExplanation: 'SSH encrypts keystrokes, passwords & files end-to-end while verifying server fingerprint against `~/.ssh/known_hosts`.',
    attackExplanation: 'TELNET DANGER: Every single root keystroke and password appears in plaintext inside Wireshark `Follow TCP Stream`!',
    defenseExplanation: 'SSH Key Auth disables password brute-forcing cleanly (`PasswordAuthentication no`).',
    defaultLeftGauges: [
      { label: 'Passwords / Commands Readable in PCAP', normalPct: 0, attackPct: 100, limitNote: 'Never run Telnet / HTTP / FTP for admin access' },
    ],
  },
  'v2-c27-tunnels': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'you',
    dstNodeId: 'db',
    nodes: [
      { id: 'you', label: 'Analyst Laptop', sublabel: '-L / -D Entry', x: 100, y: 120, role: 'pc' },
      { id: 'jump', label: 'SSH Bastion Jump', sublabel: 'TCP 22 Allowed', x: 315, y: 120, role: 'router' },
      { id: 'db', label: 'Internal DB :5432', sublabel: 'Firewalled Subnet', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'ssh1', from: 'you', to: 'jump', cost: 1, label: 'Encrypted SSH Tunnel' },
      { id: 'ssh2', from: 'jump', to: 'db', cost: 1, label: 'Forwarded East-West' },
    ],
    faultPresets: [
      { id: 'local-l', label: '-L 5432:db:5432 (Forward Single Port)', brokenEdgeIds: [], insight: '`ssh -L 5432:db:5432 user@jump` opens localhost:5432 on YOUR PC and tunnels directly through Bastion to internal DB!' },
      { id: 'dyn-d', label: '-D 1080 (Dynamic SOCKS5 Pivot)', brokenEdgeIds: [], insight: '`ssh -D 1080 user@jump` opens a SOCKS5 proxy routing ANY port/subnet seamlessly through Bastion (major SOC pivoting signal when attackers abuse it!).' },
    ],
  },
  'v2-c27-rdp': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'RDP Protected by NLA + VPN',
    rightTitle: 'WAN-Exposed RDP Port 3389 (No NLA)',
    attackToggleLabel: 'Expose Port 3389 Directly to Internet Without NLA',
    defenseToggleLabel: 'Enable NLA (CredSSP) + Gate Behind VPN/Jump Host',
    normalExplanation: 'VPN + NLA authenticates the user BEFORE spawning graphical Windows login session processes.',
    attackExplanation: 'EXPOSED RDP 3389: Magnet for credential brute-forcing, ransomware initial access, and pre-auth exploits (BlueKeep)!',
    defenseExplanation: 'NLA forces authentication before pre-auth session GUI surfaces initialize + VPN removes WAN exposure.',
    defaultLeftGauges: [
      { label: 'Pre-Auth Attack Surface & Brute-Force Risk', normalPct: 8, attackPct: 98, limitNote: 'Never expose TCP/UDP 3389 directly to public WAN!' },
    ],
  },

  // Ch 28
  'v2-c28-ftp': {
    primitive: 'sequence-ladder',
    actors: ['Client Firewall', 'FTP/SFTP Server'],
    messages: [
      { stepNo: 1, from: 'Client Firewall', to: 'FTP/SFTP Server', label: 'FTP Control TCP 21 (Cleartext USER/PASS!)', detail: 'Active FTP tells Server: "Connect BACK to my port!" — Client NAT Firewall blocks that inbound connect!', insight: 'Active FTP breaks behind NAT/firewalls; Passive FTP opens both control & data outbound, while SFTP runs encrypted inside single SSH port 22!', tone: 'amber' },
      { stepNo: 2, from: 'Client Firewall', to: 'FTP/SFTP Server', label: 'SFTP Solution: Single Encrypted TCP Port 22', detail: 'Controls + File Data multiplex cleanly over one outbound SSH channel.', insight: 'Prefer SFTP (SSH 22) over cleartext FTP (21) or TFTP (UDP 69).', tone: 'green' },
    ],
  },
  'v2-c28-smb': {
    primitive: 'sequence-ladder',
    actors: ['Client Host', 'SMB Server (:445)'],
    messages: [
      { stepNo: 1, from: 'Client Host', to: 'SMB Server (:445)', label: 'SMB2/3 Negotiate (Reject SMBv1!)', detail: 'Client negotiates dialect (disable insecure SMBv1 EternalBlue!).', insight: 'Mandatory SMB Signing proves packet authenticity and completely defeats NTLM Relay attacks!', tone: 'amber' },
      { stepNo: 2, from: 'Client Host', to: 'SMB Server (:445)', label: 'Session Setup (Kerberos/NTLM) -> Tree Connect \\srv\\share', detail: 'Authenticates user before mapping file share permissions.', insight: 'Watch lateral east-west SMB 445 bursts (Admin$ / C$ / IPC$) in Zeek smb_files.log.', tone: 'green' },
    ],
  },
  'v2-c28-ldap': {
    primitive: 'table-walker',
    mode: 'lookup-table',
    lookupScenarios: [
      {
        id: 'ldap-tree',
        label: 'LDAP Directory Bind & Tree Query',
        query: 'ldapsearch -H ldaps://dc01:636 -b "DC=corp,DC=local" "(sAMAccountName=nitesh)"',
        insight: 'Directory objects follow hierarchical Distinguished Names (CN -> OU -> DC). Always prefer LDAPS (TCP 636) or StartTLS — simple LDAP Bind on 389 exposes AD passwords in cleartext!',
        columns: ['Port', 'Protocol', 'Encrypted?', 'Filter Result'],
        rows: [
          { cells: ['389', 'Plain LDAP Simple Bind', 'NO (Cleartext!)', 'Attacker sniffs credentials!'], status: 'warn' },
          { cells: ['636', 'LDAPS over TLS', 'YES (Protected)', 'CN=Nitesh,OU=SOC,DC=corp,DC=local'], status: 'hit' },
        ],
      },
    ],
  },

  // Ch 29 (Previously Missing!)
  'v2-c29-csmaca': {
    primitive: 'sequence-ladder',
    actors: ['Wi-Fi Laptop A', 'Access Point', 'Wi-Fi Phone B'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'Wi-Fi Laptop A', to: 'Access Point', label: 'RTS (Request to Send) — Reserve Radio Airtime', detail: 'Because Wi-Fi radios share ONE half-duplex RF channel and cannot detect collisions mid-send (unlike wired Ethernet), Laptop A checks airtime + waits backoff.', insight: 'RTS/CTS solves Hidden Node collisions by announcing NAV reservation duration to ALL nearby clients!', tone: 'blue' },
      { stepNo: 2, from: 'Access Point', to: 'Wi-Fi Laptop A', label: 'CTS (Clear to Send) -> Phone B Sets NAV Quiet Timer', detail: 'AP broadcasts CTS so Phone B holds quiet while Laptop A sends data.', insight: 'Every frame requires explicit Wi-Fi ACK reply (if dropped -> automatic L2 RF retransmit!)', tone: 'green', droppable: true },
    ],
  },
  'v2-c29-join': {
    primitive: 'state-machine',
    mode: 'fsm',
    initialState: 'SCAN',
    states: [
      { id: 'SCAN', label: '1. Probe Req/Resp', summary: 'Client hears AP Beacon SSID or actively sends Probe Requests.' },
      { id: 'AUTH', label: '2. 802.11 Auth (Open/SAE)', summary: 'Legacy Open Auth step (or WPA3 SAE Exchange).' },
      { id: 'ASSOC', label: '3. Association', summary: 'Client agrees capabilities (Wi-Fi 6, channels, widths) with AP.' },
      { id: 'EAPOL', label: '4. WPA2/3 Keys + DHCP', summary: '4-Way Handshake / 802.1X derives encryption keys -> DHCP assigns IP!' },
    ],
    transitions: [
      { from: 'SCAN', event: 'Pick Strongest AP', to: 'AUTH', reason: 'Client picks matching SSID/BSSID.' },
      { from: 'AUTH', event: 'Auth Success', to: 'ASSOC', reason: 'AP allocates Association ID (AID).' },
      { from: 'ASSOC', event: 'Complete 4-Way + DORA', to: 'EAPOL', reason: 'Encrypted data frames now flow over Wi-Fi!' },
      { from: 'EAPOL', event: 'Deauth Frame Abuse', to: 'SCAN', reason: 'Unprotected 802.11 Deauth resets client back to Step 1!' },
    ],
  },

  // Ch 30 (Previously Missing!)
  'v2-c30-chan': {
    primitive: 'slider-gauge',
    mode: 'wifi-channels',
    sliderLabel: '2.4 GHz Wi-Fi Channel',
    min: 1,
    max: 11,
    step: 1,
    defaultVal: 6,
    unit: '',
    presets: [
      { label: 'Ch 1 (Clean)', value: 1, note: 'Non-overlapping' },
      { label: 'Ch 3 (BAD Overlap!)', value: 3, note: 'Clashes Ch 1 + Ch 6' },
      { label: 'Ch 6 (Clean)', value: 6, note: 'Non-overlapping' },
      { label: 'Ch 11 (Clean)', value: 11, note: 'Non-overlapping' },
    ],
  },
  'v2-c30-hidden': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'staA',
    dstNodeId: 'staB',
    nodes: [
      { id: 'staA', label: 'Client A (West)', sublabel: 'Hears AP ONLY', x: 95, y: 120, role: 'pc' },
      { id: 'ap', label: 'Center AP', sublabel: 'Hears BOTH -> Collide!', x: 315, y: 120, role: 'router' },
      { id: 'staB', label: 'Client B (East)', sublabel: 'Cannot Hear Client A!', x: 535, y: 120, role: 'attacker' },
    ],
    edges: [
      { id: 'w1', from: 'staA', to: 'ap', cost: 1, label: 'RF Link A' },
      { id: 'w2', from: 'ap', to: 'staB', cost: 1, label: 'RF Link B' },
    ],
    faultPresets: [
      { id: 'hidden-hit', label: 'Both Clients Transmit Unannounced (Collision!)', brokenEdgeIds: ['w1', 'w2'], insight: 'Client A and Client B sit behind walls out of each other\'s range -> both think airtime is idle and collide AT the Center AP! RTS/CTS fixes this cleanly.', blockedOrDropped: true },
    ],
  },
  'v2-c30-roam': {
    primitive: 'sequence-ladder',
    actors: ['Moving Phone', 'Old Weak AP1 (-82dBm)', 'New Strong AP2 (-55dBm)'],
    messages: [
      { stepNo: 1, from: 'Moving Phone', to: 'Old Weak AP1 (-82dBm)', label: '802.11k/v Hint: AP2 Nearby at -55dBm', detail: 'Without 802.11k/v, Sticky Clients cling stubbornly to weak AP1 causing VoIP drops!', insight: 'Client device (NOT AP) decides when to roam — 802.11k/v share neighbor lists & politely steer.', tone: 'amber' },
      { stepNo: 2, from: 'Moving Phone', to: 'New Strong AP2 (-55dBm)', label: '802.11r Fast BSS Transition (<50ms)', detail: 'Cached PMK key mobility skips slow full RADIUS 802.1X re-auth.', insight: 'Seamless L2 roam preserves IP & live voice/video calls with zero packet gap.', tone: 'green' },
    ],
  },

  // Ch 31
  'v2-c31-wpa2': {
    primitive: 'sequence-ladder',
    actors: ['Supplicant (Client)', 'AP Authenticator', 'Passive Sniffer (Evil)'],
    supportsDrop: true,
    messages: [
      { stepNo: 1, from: 'AP Authenticator', to: 'Supplicant (Client)', label: 'M1: ANonce (Random Number)', detail: 'Both know PMK (from PSK passphrase); AP sends random ANonce.', insight: 'Never transmits actual Wi-Fi password over the air — proves knowledge via MIC hashes!', tone: 'blue' },
      { stepNo: 2, from: 'Supplicant (Client)', to: 'AP Authenticator', label: 'M2: SNonce + MIC -> Client Derives PTK', detail: 'Client computes PTK encryption key from PMK + ANonce + SNonce + MACs.', insight: 'If an attacker spoofs Deauth frames to force M1–M4 capture, weak passphrases can be brute-forced OFFLINE!', tone: 'amber', droppable: true, dropOutcome: 'Deauth Attack forces immediate reconnect so attacker captures M1/M2 EAPOL!' },
      { stepNo: 3, from: 'AP Authenticator', to: 'Supplicant (Client)', label: 'M3/M4: Install PTK + GTK -> AES-CCMP Encrypted Data', detail: 'Both sides install session keys and begin AES-CCMP frame encryption.', insight: 'Upgrade to WPA3-SAE & PMF (802.11w) to block offline dictionary cracks and deauth spoofing.', tone: 'green' },
    ],
  },
  'v2-c31-wpa3': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'WPA3-Personal (SAE Dragonfly)',
    rightTitle: 'WPA2-PSK (4-Way Handshake Vulnerability)',
    attackToggleLabel: 'Capture Handshake & Run 1M Passphrase Dictionary Crack Offline',
    defenseToggleLabel: 'Enforce WPA3-Only (Disable Downgrade Transition Mode)',
    normalExplanation: 'WPA3-SAE computes a fresh Zero-Knowledge Ephemeral Key per connection — capturing traffic NEVER lets attackers guess offline!',
    attackExplanation: 'WPA2-PSK VULNERABILITY: Attacker grabs EAPOL M1/M2 (or PMKID) and cracks weak Wi-Fi passwords offline at millions of guesses/sec on GPU!',
    defenseExplanation: 'STRICT WPA3 (No Transition Mode): Blocks downgrade attacks & enforces Protected Management Frames (PMF) automatically.',
    defaultLeftGauges: [
      { label: 'Offline GPU Password Cracking Feasibility', normalPct: 0, attackPct: 95, limitNote: 'SAE limits attackers strictly to live 1-by-1 online guesses' },
    ],
  },
  'v2-c31-dot1x': {
    primitive: 'sequence-ladder',
    actors: ['Endpoint Supplicant', 'AP / Switch (Authenticator)', 'RADIUS Auth Server'],
    messages: [
      { stepNo: 1, from: 'Endpoint Supplicant', to: 'AP / Switch (Authenticator)', label: 'EAPoL-Start (Wait Port Blocked)', detail: 'Switch/AP blocks ALL LAN/IP access except EAP authentication frames.', insight: 'Authenticator NEVER holds the password list — it simply relays credentials to RADIUS/AD.', tone: 'amber' },
      { stepNo: 2, from: 'AP / Switch (Authenticator)', to: 'RADIUS Auth Server', label: 'RADIUS Access-Request (EAP-TLS Cert / PEAP Inner)', detail: 'Client validates RADIUS server CA cert FIRST before sharing inner credentials!', insight: 'SKIPPING server cert check on client devices leaks AD hashes straight to an Evil Twin AP!', tone: 'blue' },
      { stepNo: 3, from: 'RADIUS Auth Server', to: 'AP / Switch (Authenticator)', label: 'Access-Accept + Dynamic VLAN Assignment -> Port Open', detail: 'Switch/AP opens port and places user into dynamic corporate or guest VLAN.', insight: 'Per-user unique keys eliminate shared-password rotation headaches.', tone: 'green' },
    ],
  },
  'v2-c31-evil': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Verified Corporate SSID + Server Cert',
    rightTitle: 'Rogue Evil Twin + Captive Portal Phish',
    attackToggleLabel: 'Broadcast Fake Matching "CorpWiFi" With Stronger dBm',
    defenseToggleLabel: 'Enable WIPS + Strict 802.1X Server Cert Validation',
    normalExplanation: 'Client checks corporate CA cert fingerprint automatically — refuses rogue AP impersonators.',
    attackExplanation: 'EVIL TWIN CAPTURE: Client auto-joins unverified stronger signal -> fake Captive Portal harvests domain passwords + intercepts HTTP/DNS!',
    defenseExplanation: '802.1X Cert Pinning + Wireless IDS detects unauthorized BSSID broadcasting corporate SSID immediately.',
    defaultLeftGauges: [
      { label: 'Client Traffic Hijacked Through Rogue AP', normalPct: 0, attackPct: 100, limitNote: 'Never bypass invalid cert warnings on Wi-Fi onboarding!' },
    ],
  },

  // Ch 32 (Previously Missing!)
  'v2-c32-triage': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'UDP', src: '10.0.50.14', dstPort: '53' },
    testPackets: [
      { label: 'Connected Wi-Fi, No Internet (:53)', pkt: { proto: 'UDP', src: '10.0.50.14', dstPort: '53' } },
      { label: 'Connected, Can Ping 8.8.8.8 Only', pkt: { proto: 'ICMP', src: '10.0.50.14', dstPort: '0' } },
    ],
    rules: [
      { id: 'RF1', action: 'DENY', proto: 'TCP', src: 'ANY', dstPort: '443', note: '1. RF / SNR Check (-65dBm+ Clean Link?)' },
      { id: 'RF2', action: 'DENY', proto: 'UDP', src: 'ANY', dstPort: '67', note: '2. Auth & DHCP IP Check (Got non-169.254 IP?)' },
      { id: 'RF3', action: 'ALLOW', proto: 'ICMP', src: 'ANY', dstPort: '0', note: '3. Gateway / Ping 8.8.8.8 Pass (Routing Works)' },
      { id: 'RF4', action: 'ALLOW', proto: 'UDP', src: '10.0.50.14', dstPort: '53', note: '4. DNS Lookup Working? (Wait: if Ping passes, Fix DNS!)' },
    ],
  },

  // Ch 33 (Previously Missing!)
  'v2-c33-devs': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'L1 Hub', role: 'Repeater Only', srcMac: 'AA', dstMac: 'BB', srcIp: '10.1.1.5', dstIp: '10.1.2.9', ttl: 64, changedFields: [], note: 'Half-duplex broadcasts incoming bits to EVERY port blindly.' },
      { hop: 'L2 Switch', role: 'ASIC MAC Table', srcMac: 'AA', dstMac: 'R1-MAC', srcIp: '10.1.1.5', dstIp: '10.1.2.9', ttl: 64, changedFields: [], note: 'Reads ONLY Dest MAC -> forwards unicast at wire speed, never touches IP or TTL.' },
      { hop: 'L3 Switch SVI / Router', role: 'L3 Boundary', srcMac: 'R1-WAN', dstMac: 'SRV-MAC', srcIp: '10.1.1.5', dstIp: '10.1.2.9', ttl: 63, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'Breaks broadcast domain, strips L2 MACs, checks routing table, rewrites MAC + decrements TTL.' },
    ],
  },
  'v2-c33-ha': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'lan',
    dstNodeId: 'wan',
    nodes: [
      { id: 'lan', label: 'Access LAN', sublabel: 'HSRP/VRRP GW .1', x: 95, y: 120, role: 'pc' },
      { id: 'r1', label: 'Core R1 (Active)', sublabel: 'Priority 110', x: 315, y: 60, role: 'router' },
      { id: 'r2', label: 'Core R2 (Standby)', sublabel: 'Priority 100', x: 315, y: 185, role: 'switch' },
      { id: 'wan', label: 'WAN Uplink', sublabel: 'Enterprise Cloud', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'h1', from: 'lan', to: 'r1', cost: 1, label: 'Virtual GW Active' },
      { id: 'h2', from: 'r1', to: 'wan', cost: 1 },
      { id: 'b1', from: 'lan', to: 'r2', cost: 2, label: 'Standby Ready' },
      { id: 'b2', from: 'r2', to: 'wan', cost: 2 },
    ],
    faultPresets: [
      { id: 'r1-die', label: 'Fail Core R1 Hardware', brokenEdgeIds: ['h1', 'h2'], insight: 'Core R2 detects missed HSRP/VRRP hellos and claims the exact Virtual IP (.1) + Virtual MAC — hosts recover seamlessly without changing Gateway settings!' },
    ],
  },

  // Ch 34 (Previously Missing!)
  'v2-c34-chain': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Laptop Wi-Fi', role: 'Client RF -> Router', srcMac: 'LAP', dstMac: 'HOME-AP', srcIp: '192.168.1.22', dstIp: '1.1.1.1', ttl: 64, changedFields: [], note: 'Client sends wireless 802.11 frame to local Gateway IP.' },
      { hop: 'Home Router + NAT', role: 'Private -> ISP WAN', srcMac: 'R-WAN', dstMac: 'ISP-BRAS', srcIp: '100.64.5.9', dstIp: '1.1.1.1', ttl: 63, changedFields: ['srcMac', 'dstMac', 'srcIp', 'ttl'], note: 'Swaps RFC1918 IP with ISP WAN / CGNAT IP before passing Ethernet to ONT.' },
      { hop: 'ONT (Optical Terminal)', role: 'Copper -> PON Laser', srcMac: 'R-WAN', dstMac: 'ISP-BRAS', srcIp: '100.64.5.9', dstIp: '1.1.1.1', ttl: 63, changedFields: [], note: 'Physical L1 media converter between Gigabit copper Ethernet and Passive Optical fiber to ISP OLT!' },
    ],
  },
  'v2-c34-dblnat': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Bridge Mode (Clean Single NAT)',
    rightTitle: 'Double NAT (ISP Router -> Own Router NAT)',
    attackToggleLabel: 'Stack Router Behind ISP Modem Router Mode',
    normalExplanation: 'Placing ISP ONT/Modem in Bridge Mode gives your firewall/router the public/WAN edge cleanly — VPNs & port-forwarding work immediately.',
    attackExplanation: 'DOUBLE NAT: Port forwarding & inbound IPsec break because external WAN hits ISP Router, NOT your inner router unless configured twice!',
    defaultLeftGauges: [
      { label: 'Inbound Port-Forward / VPN Reliability', normalPct: 98, attackPct: 25, limitNote: 'Put ISP gateway in Bridge Mode if running your own router!' },
    ],
  },

  // Ch 35
  'v2-c35-state': {
    primitive: 'rule-funnel',
    mode: 'sg-vs-nacl',
    naclReturnRulePresent: false,
  },
  'v2-c35-asym': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'cli',
    dstNodeId: 'srv',
    nodes: [
      { id: 'cli', label: 'Client', sublabel: '10.1.0.5', x: 95, y: 120, role: 'pc' },
      { id: 'fw1', label: 'Firewall A (Has State)', sublabel: 'Saw Outbound SYN', x: 315, y: 60, role: 'router' },
      { id: 'fw2', label: 'Firewall B (NO State!)', sublabel: 'Receives Return SYN-ACK', x: 315, y: 185, role: 'attacker' },
      { id: 'srv', label: 'Server', sublabel: 'Replies via FW B!', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'out1', from: 'cli', to: 'fw1', cost: 1, label: 'SYN Outbound' },
      { id: 'out2', from: 'fw1', to: 'srv', cost: 1 },
      { id: 'in1', from: 'srv', to: 'fw2', cost: 2, label: 'Asymmetric Reply' },
      { id: 'in2', from: 'fw2', to: 'cli', cost: 2 },
    ],
    faultPresets: [
      { id: 'asym-drop', label: 'Force Return Packet Through Firewall B', brokenEdgeIds: ['in2'], insight: 'Because Firewall B never saw the initial outbound SYN, its stateful connection table rejects the return SYN-ACK as unsolicited noise!', blockedOrDropped: true },
    ],
  },
  'v2-c35-order': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
  },

  // Ch 36 (Previously Missing!)
  'v2-c36-proxy': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Forward Proxy (Shields/Polices Clients)',
    rightTitle: 'Reverse Proxy (Shields/Balances Servers)',
    attackToggleLabel: 'Switch Client-Side Egress vs Server-Side Origin WAF',
    normalExplanation: 'Forward Proxy sits beside internal users -> enforces URL filtering, logs outbound browsing, hides client IPs.',
    attackExplanation: 'Reverse Proxy sits in front of web backends (Nginx/Cloudflare) -> hides real server IPs, terminates TLS, filters WAF attacks & balances load!',
    defaultLeftGauges: [
      { label: 'Controls Outbound Client Requests', normalPct: 100, attackPct: 0, limitNote: 'Forward = Client edge | Reverse = Server edge' },
    ],
  },
  'v2-c36-xff': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Untrusted Client Spoof', role: 'Injected Fake XFF', srcMac: 'C', dstMac: 'CDN', srcIp: '198.51.100.77', dstIp: '104.16.1.2', ttl: 54, changedFields: [], note: 'Attacker manually adds `X-Forwarded-For: 127.0.0.1` trying to bypass origin IP allowlists!' },
      { hop: 'Trusted Reverse Proxy', role: 'Appends Real Src IP', srcMac: 'CDN', dstMac: 'APP', srcIp: '10.0.0.5', dstIp: '10.0.2.20', ttl: 63, changedFields: ['srcIp', 'dstIp', 'ttl'], note: 'ALWAYS trust the rightmost IP added by your own trusted proxy (198.51.100.77), NEVER leftmost client-supplied IP!' },
    ],
  },
  'v2-c36-lb': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'lb',
    dstNodeId: 'app2',
    nodes: [
      { id: 'cli', label: 'Users', sublabel: 'VIP 203.0.113.10:443', x: 95, y: 120, role: 'pc' },
      { id: 'lb', label: 'L7 Load Balancer', sublabel: 'Health Probe /healthz', x: 295, y: 120, role: 'router' },
      { id: 'app1', label: 'Backend App #1', sublabel: 'Active Target', x: 520, y: 65, role: 'attacker' },
      { id: 'app2', label: 'Backend App #2', sublabel: 'Healthy Pool', x: 520, y: 180, role: 'server' },
    ],
    edges: [
      { id: 'e0', from: 'cli', to: 'lb', cost: 1, label: 'TLS VIP' },
      { id: 'e1', from: 'lb', to: 'app1', cost: 1, label: 'Weight 50%' },
      { id: 'e2', from: 'lb', to: 'app2', cost: 2, label: 'Backup / Pooled' },
    ],
    faultPresets: [
      { id: 'drain1', label: 'Backend App #1 Fails /healthz Probe', brokenEdgeIds: ['e1'], insight: 'Health check failure drains App #1 out of active rotation automatically — users shift seamlessly to App #2 cleanly!' },
    ],
  },

  // Ch 37 (Previously Missing!)
  'v2-c37-ids': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Passive NIDS (SPAN / Optical TAP Copy)',
    rightTitle: 'Inline NIPS (Direct Traffic Path)',
    attackToggleLabel: 'Send Known SQLi Exploit & Test Sensor Crash',
    defenseToggleLabel: 'Configure Hardware Fail-Open Bypass',
    normalExplanation: 'Passive IDS sees copied wire traffic -> alerts SIEM with ZERO outage risk if crashed, yet CANNOT drop the initial exploit packet!',
    attackExplanation: 'Inline IPS drops malicious flows mid-wire immediately, yet if inline IPS hardware hangs in Fail-Closed mode, the entire office goes offline!',
    defenseExplanation: 'Inline IPS + Hardware Optical Bypass keeps safe inline blocking with emergency link survival.',
    defaultLeftGauges: [
      { label: 'Can Block Exploits Before Reaching Target', normalPct: 0, attackPct: 100, limitNote: 'Passive IDS alerts only; Inline IPS blocks live!' },
    ],
  },
  'v2-c37-tuning': {
    primitive: 'slider-gauge',
    mode: 'perf-budget',
    sliderLabel: 'Rule Sensitivity Threshold',
    min: 10,
    max: 90,
    step: 10,
    defaultVal: 50,
    unit: '% strictness',
    presets: [{ label: 'Too Loose (20%)', value: 20, note: 'Misses attacks (FN)' }, { label: 'Balanced Tuned (50%)', value: 50, note: 'SOC optimal' }, { label: 'Over-Strict (90%)', value: 90, note: 'Alert fatigue (FP)' }],
    bands: [
      { maxVal: 30, tone: 'bad', summary: 'Too Loose: Zero noise, but attacker payloads sneak past silently (High False Negatives)!', metrics: [{ label: 'SOC Risk', value: 'Missed Breaches (FN)' }] },
      { maxVal: 65, tone: 'good', summary: 'Tuned Threshold: Suppresses known scanner/CDN noise while keeping critical exploits loud and actionable.', metrics: [{ label: 'Analyst Efficiency', value: 'High Signal / Low Noise' }] },
      { maxVal: 90, tone: 'warn', summary: 'Over-Strict: Generates 4,000 False Positives daily causing analyst alert fatigue or blocking legit business traffic!', metrics: [{ label: 'Risk', value: 'Alert Fatigue & Legit Drops (FP)' }] },
    ],
  },

  // Ch 38 (Previously Missing!)
  'v2-c38-home': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'iot',
    dstNodeId: 'nas',
    nodes: [
      { id: 'iot', label: 'Compromised Smart TV', sublabel: 'VLAN 30 IoT', x: 100, y: 120, role: 'attacker' },
      { id: 'fw', label: 'Home Router Firewall', sublabel: 'Zone Isolation', x: 315, y: 120, role: 'router' },
      { id: 'nas', label: 'Work Laptop + NAS', sublabel: 'VLAN 10 Trusted', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'i1', from: 'iot', to: 'fw', cost: 1, label: 'WAN Only Allowed' },
      { id: 'i2', from: 'fw', to: 'nas', cost: 1, label: 'Deny IoT -> Trusted!' },
    ],
    faultPresets: [
      { id: 'block-iot', label: 'IoT Device Attempts SMB Scan on Work Laptop', brokenEdgeIds: ['i2'], insight: 'Putting cameras/TVs on isolated IoT/Guest SSIDs + AP Isolation blocks east-west lateral scans even if vendor firmware gets hacked!', blockedOrDropped: true },
    ],
  },

  // Ch 39 (Previously Missing!)
  'v2-c39-tier': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'desk',
    dstNodeId: 'core',
    nodes: [
      { id: 'desk', label: 'Access Layer', sublabel: 'PoE User Ports', x: 95, y: 120, role: 'pc' },
      { id: 'd1', label: 'Distribution A', sublabel: 'VLAN SVI + Policy', x: 300, y: 60, role: 'switch' },
      { id: 'd2', label: 'Distribution B', sublabel: 'Redundant Pair', x: 300, y: 185, role: 'switch' },
      { id: 'core', label: 'Core Layer', sublabel: 'High-Speed L3 Switch', x: 525, y: 120, role: 'router' },
    ],
    edges: [
      { id: 'e1', from: 'desk', to: 'd1', cost: 1, label: 'L2/L3 Primary' },
      { id: 'e2', from: 'd1', to: 'core', cost: 1 },
      { id: 'e3', from: 'desk', to: 'd2', cost: 2, label: 'Backup Uplink' },
      { id: 'e4', from: 'd2', to: 'core', cost: 2 },
    ],
    faultPresets: [
      { id: 'dist-fail', label: 'Distribution Switch A Fails', brokenEdgeIds: ['e1', 'e2'], insight: 'Access switches keep users online seamlessly via Distribution B — Failure Domains localize outages cleanly to single building blocks!' },
    ],
  },
  'v2-c39-ew': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '10.0.50.14', dstPort: '445' },
    testPackets: [
      { label: 'HR PC -> Finance DB (:1433)', pkt: { proto: 'TCP', src: '10.0.50.14', dstPort: '1433' } },
      { label: 'SOC Admin Jump -> Finance (:22)', pkt: { proto: 'TCP', src: '192.168.10.5', dstPort: '22' } },
    ],
    rules: [
      { id: 'EW1', action: 'DENY', proto: 'TCP', src: '10.0.50.0/24', dstPort: '1433', note: 'Block HR VLAN direct to Finance DB' },
      { id: 'EW2', action: 'ALLOW', proto: 'TCP', src: '192.168.10.0/24', dstPort: '22', note: 'Permit Jump Host SSH' },
      { id: 'EW3', action: 'ALLOW', proto: 'TCP', src: 'ANY', dstPort: '443', note: 'Permit Internal HTTPS Apps' },
    ],
  },

  // Ch 40 (Previously Missing!)
  'v2-c40-wan': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'br',
    dstNodeId: 'hq',
    nodes: [
      { id: 'br', label: 'Branch SD-WAN Edge', sublabel: 'Monitors Latency/Loss', x: 95, y: 120, role: 'router' },
      { id: 'mpls', label: 'MPLS Fiber WAN', sublabel: 'SLA <20ms', x: 315, y: 60, role: 'switch' },
      { id: 'lte', label: '5G / Broadband DIA', sublabel: 'IPsec Overlay', x: 315, y: 185, role: 'server' },
      { id: 'hq', label: 'HQ Data Center', sublabel: 'Target Apps', x: 530, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'w1', from: 'br', to: 'mpls', cost: 1, label: 'MPLS Primary' },
      { id: 'w2', from: 'mpls', to: 'hq', cost: 1 },
      { id: 'l1', from: 'br', to: 'lte', cost: 3, label: 'SD-WAN IPsec Tunnel' },
      { id: 'l2', from: 'lte', to: 'hq', cost: 3 },
    ],
    faultPresets: [
      { id: 'mpls-brownout', label: 'Simulate MPLS Brownout (High Jitter / Loss)', brokenEdgeIds: ['w1'], insight: 'SD-WAN measures real application loss/jitter per path -> automatically shifts VoIP & ERP over encrypted LTE/Broadband IPsec within seconds!' },
    ],
  },
  'v2-c40-mpls': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Ingress PE Router', role: 'PUSH Label 2401', srcMac: 'CE', dstMac: 'PE1', srcIp: '10.1.0.5', dstIp: '10.9.0.5', ttl: 64, changedFields: ['srcMac', 'dstMac'], note: 'Provider Edge pushes MPLS Label 2401 between L2 and L3 — core routers never inspect tenant private IPs!' },
      { hop: 'Core P Router', role: 'SWAP Label 2401 -> 3910', srcMac: 'PE1', dstMac: 'P1', srcIp: '10.1.0.5', dstIp: '10.9.0.5', ttl: 63, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'Switches strictly on fast label index (`Label Swap`), keeping multiple customers isolated in separate VRFs.' },
      { hop: 'Egress PE Router', role: 'POP Label -> Deliver IP', srcMac: 'PE2', dstMac: 'CE2', srcIp: '10.1.0.5', dstIp: '10.9.0.5', ttl: 62, changedFields: ['srcMac', 'dstMac', 'ttl'], note: 'Removes label and hands clean original IP packet to remote branch.' },
    ],
  },

  // Ch 41 (Previously Missing!)
  'v2-c41-clos': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'l1',
    dstNodeId: 'l2',
    nodes: [
      { id: 'l1', label: 'Leaf 1 (ToR Rack A)', sublabel: '10.10.1.0/24', x: 110, y: 175, role: 'switch' },
      { id: 's1', label: 'Spine 1', sublabel: 'Equal-Cost ECMP', x: 220, y: 60, role: 'router' },
      { id: 's2', label: 'Spine 2', sublabel: 'Equal-Cost ECMP', x: 420, y: 60, role: 'router' },
      { id: 'l2', label: 'Leaf 2 (ToR Rack B)', sublabel: '10.10.2.0/24', x: 530, y: 175, role: 'server' },
    ],
    edges: [
      { id: 'ls11', from: 'l1', to: 's1', cost: 1, label: 'ECMP 100G' },
      { id: 'ls21', from: 's1', to: 'l2', cost: 1, label: 'ECMP 100G' },
      { id: 'ls12', from: 'l1', to: 's2', cost: 2, label: 'Alt Spine' },
      { id: 'ls22', from: 's2', to: 'l2', cost: 2 },
    ],
    faultPresets: [
      { id: 'spine-down', label: 'Spine 1 Switch Maintenance', brokenEdgeIds: ['ls11', 'ls21'], insight: 'In Leaf-Spine Clos architecture, ANY Leaf is strictly 2 hops (Leaf->Spine->Leaf) from any other Leaf — losing Spine 1 cleanly reduces capacity without breaking paths or STP!' },
    ],
  },
  'v2-c41-vxlan': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'out_ip', name: 'Outer Underlay IP', bitsOrBytes: '20B', value: 'VTEP1 -> VTEP2', role: 'Carries traffic over L3 Leaf-Spine underlay.' },
      { id: 'out_udp', name: 'Outer UDP Port', bitsOrBytes: '8B', value: 'Dst UDP 4789', role: 'Hash entropy in Src Port spreads overlay across Spine ECMP paths!' },
      { id: 'vni', name: 'VXLAN Header (24-bit VNI)', bitsOrBytes: '8B (16M Segments!)', value: 'VNI 100500', role: 'Replaces 4,094 VLAN cap with 16 MILLION isolated tenant L2 overlays!', securityNote: 'Security tools looking ONLY at Outer IPs miss East-West inner payloads unless VXLAN decapsulation is enabled!' },
      { id: 'in_eth', name: 'Inner Tenant Ethernet + Payload', bitsOrBytes: 'Full L2+L3+L4', value: 'VM1 -> VM2 Frame', role: 'Original VM MACs & IPs stretch seamlessly across separate physical racks.' },
    ],
  },

  // Ch 42
  'v2-c42-nat': {
    primitive: 'table-walker',
    mode: 'nat-conntrack',
    natMode: 'snat-pat',
  },
  'v2-c42-pat': {
    primitive: 'table-walker',
    mode: 'nat-conntrack',
    natMode: 'snat-pat',
  },
  'v2-c42-dnat': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Public Client -> WAN Edge', role: 'Inbound Request', srcMac: 'ISP', dstMac: 'FW-EXT', srcIp: '198.51.100.12', dstIp: '203.0.113.5:443', ttl: 55, changedFields: [], note: 'External user targets your Router Public IP:443.' },
      { hop: 'Edge FW DNAT Translation', role: 'Rewrites DESTINATION!', srcMac: 'FW-DMZ', dstMac: 'WEB1', srcIp: '198.51.100.12', dstIp: '10.50.0.10:8443', ttl: 54, changedFields: ['srcMac', 'dstMac', 'dstIp', 'ttl'], note: 'DNAT swaps Dst 203.0.113.5:443 -> DMZ Server 10.50.0.10:8443 while preserving Src IP for web logs!' },
    ],
  },
  'v2-c42-cgnat': {
    primitive: 'event-lanes',
    mode: 'attribution-chain',
    lanes: ['Target Web Log (Public Only)', 'ISP CGNAT Port-Block Log', 'Subscriber Router Lease'],
    records: [
      { id: 'cg1', lane: 'Target Web Log (Public Only)', time: '09:12:04Z', correlationKey: '100.64.9.10:34001', suspicious: true, summary: 'Login attack from 198.51.100.99 SrcPort 34001 -> Web App', fields: { pub: '198.51.100.99:34001' } },
      { id: 'cg2', lane: 'ISP CGNAT Port-Block Log', time: '09:12:04Z', correlationKey: '100.64.9.10:34001', suspicious: true, summary: 'NAT Map: Sub 100.64.9.10:49100 -> Pub 198.51.100.99:34001 (Ports 34000-34999)', fields: { block: '34000-34999' } },
      { id: 'cg3', lane: 'ISP CGNAT Port-Block Log', time: '09:12:04Z', correlationKey: '100.64.9.55:35002', summary: 'Other Neighbor Sub 100.64.9.55 shares SAME 198.51.100.99 IP (Ports 35000-35999)!', fields: { sub: '100.64.9.55' } },
      { id: 'cg4', lane: 'Subscriber Router Lease', time: '09:10:00Z', correlationKey: '100.64.9.10:34001', suspicious: true, summary: 'RADIUS PPPoE Auth -> Account #A8842 (Exact Port + UTC Window Match!)', fields: { acct: 'A8842' } },
    ],
  },

  // Ch 43 non-pilot
  'v2-c43-wild': {
    primitive: 'bit-strip',
    mode: 'bit-grid',
    defaultIp: '0.0.0.255',
    defaultCidr: 24,
  },
  'v2-c43-place': {
    primitive: 'link-fail-graph',
    mode: 'topology-cut',
    srcNodeId: 'src',
    dstNodeId: 'srv',
    nodes: [
      { id: 'src', label: 'Untrusted Host', sublabel: 'Near Extended ACL', x: 95, y: 120, role: 'attacker' },
      { id: 'r1', label: 'Router R1', sublabel: 'Extended ACL (Src)', x: 255, y: 120, role: 'router' },
      { id: 'wan', label: 'Core WAN', sublabel: 'Save Bandwidth!', x: 400, y: 120, role: 'switch' },
      { id: 'srv', label: 'Target Router R2', sublabel: 'Standard ACL (Dst)', x: 540, y: 120, role: 'server' },
    ],
    edges: [
      { id: 'e1', from: 'src', to: 'r1', cost: 1, label: 'Drop Early' },
      { id: 'e2', from: 'r1', to: 'wan', cost: 1, label: 'Unneeded Transit' },
      { id: 'e3', from: 'wan', to: 'srv', cost: 1, label: 'Std ACL Only Matches Src IP' },
    ],
    faultPresets: [
      { id: 'ext-early', label: 'Apply Extended ACL Near Source (Stop Junk Early!)', brokenEdgeIds: ['e2'], insight: 'Extended ACLs match BOTH Src+Dst+Port -> place near SOURCE to drop unwanted traffic before wasting WAN bandwidth; Standard ACLs match Src IP only -> place near DESTINATION!' },
    ],
  },

  // Ch 44 (Previously Missing!)
  'v2-c44-dmz': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Single-Leg Flat LAN (Web Inside Users Subnet)',
    rightTitle: 'Isolated DMZ Zone (Web Server Hacked)',
    attackToggleLabel: 'Public Web Server Exploited via SQLi / RCE',
    defenseToggleLabel: 'Enforce Strict DMZ -> LAN = DENY ALL',
    normalExplanation: 'Even in healthy traffic, separating public-facing servers into a DMZ isolates Internet blast radius from internal AD/Database subnets.',
    attackExplanation: 'FLAT LAN OUTAGE: Compromised web server immediately ARP-scans and SMB-pivots straight into internal Employee PCs & Finance DB!',
    defenseExplanation: 'DMZ CONTAINED: Web server is breached yet Firewall blocks ALL DMZ -> Internal LAN initiation; attacker hits a brick wall.',
    defaultLeftGauges: [
      { label: 'Lateral Reach Into Internal AD From Compromised Web', normalPct: 85, attackPct: 0, limitNote: 'DMZ initiates connections ONLY out to specific app DB ports if permitted, NEVER raw LAN!' },
    ],
  },
  'v2-c44-natfw': {
    primitive: 'hop-diff-table',
    rows: [
      { hop: 'Order of Operations: Inbound Packet', role: 'Check Policy Order!', srcMac: 'WAN', dstMac: 'FW', srcIp: '198.51.100.5', dstIp: '203.0.113.5', ttl: 55, changedFields: [], note: 'Packet arrives at outside interface targeting Public VIP.' },
      { hop: 'Vendor-Specific DNAT vs ACL', role: 'Pre-NAT vs Post-NAT', srcMac: 'FW', dstMac: 'DMZ', srcIp: '198.51.100.5', dstIp: '10.50.0.10', ttl: 54, changedFields: ['dstIp', 'ttl'], note: 'CRITICAL TRAP: Cisco ASA/FTD evaluates ACLs on pre/post depending on version (`real IP`), Palo Alto security zones match post-zone/pre-NAT IP — ALWAYS verify vendor order!' },
    ],
  },

  // Ch 45
  'v2-c45-mode': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'new_ip', name: 'New Outer IP (Tunnel Mode)', bitsOrBytes: '20B', value: 'BranchGW -> HQGW', role: 'Added ONLY in Site-to-Site Tunnel Mode so private 10.x subnets cross the public Internet!' },
      { id: 'esp', name: 'ESP Header (IP Proto 50)', bitsOrBytes: '8B', value: 'SPI + SeqNum', role: 'Identifies Security Association; Transport mode skips adding Outer IP.' },
      { id: 'enc', name: 'Encrypted Inner IP + Payload', bitsOrBytes: 'AES-GCM', value: 'Ciphertext Blob', role: 'Hides original private endpoints (in Tunnel Mode) plus all TCP/HTTP data!' },
      { id: 'icv', name: 'ESP Auth Trailer (ICV)', bitsOrBytes: '16B', value: 'HMAC/GCM Tag', role: 'Prevents tampering or bit-flipping anywhere across the WAN.' },
    ],
  },
  'v2-c45-ike': {
    primitive: 'sequence-ladder',
    actors: ['Branch VPN Gateway', 'HQ VPN Gateway'],
    supportsObserverToggle: true,
    messages: [
      { stepNo: 1, from: 'Branch VPN Gateway', to: 'HQ VPN Gateway', label: 'IKEv2 Phase 1 (UDP 500): IKE_SA_INIT + IKE_AUTH', detail: 'Establishes encrypted & authenticated Control Channel via DH + PSK/Certificates.', insight: 'IKEv2 completes BOTH control authentication and initial child SA in fewer messages than legacy IKEv1!', observerView: 'UDP 500 Cleartext Init -> Auth Encrypted', tone: 'blue' },
      { stepNo: 2, from: 'Branch VPN Gateway', to: 'HQ VPN Gateway', label: 'Phase 2: Child ESP Tunnel SAs + Traffic Flow', detail: 'Derives fast symmetric AES-GCM session keys for IPsec ESP (Proto 50 or UDP 4500 NAT-T).', insight: 'Remember reduce LAN/VPN MTU to ~1380B or MSS Clamp 1360B to avoid ESP fragmentation!', observerView: 'Encrypted ESP Blob (Zero Visible Inner IPs)', tone: 'green' },
    ],
  },
  'v2-c45-split': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Full-Tunnel VPN (0.0.0.0/0 -> Corp)',
    rightTitle: 'Split-Tunnel VPN (Direct Local Internet)',
    attackToggleLabel: 'Employee Browses Malicious Link on Coffee Shop Wi-Fi',
    normalExplanation: 'All traffic forces through HQ Firewall/Proxy/DLP — full SOC inspection everywhere, at cost of extra HQ WAN bandwidth.',
    attackExplanation: 'SPLIT-TUNNEL RISK: Malicious web download bypasses Corp Proxy completely — compromised laptop can then bridge straight into Corp VPN tunnel!',
    defaultLeftGauges: [
      { label: 'Traffic Inspected by Corp Security Stack', normalPct: 100, attackPct: 35, limitNote: 'Use NAT-T UDP 4500 whenever crossing client PAT routers!' },
    ],
  },

  // Ch 46
  'v2-c46-l2def': {
    primitive: 'split-compare',
    mode: 'resource-exhaustion',
    leftTitle: 'Protected Access Switch (3-Step Chain)',
    rightTitle: 'Unprotected Switch (ARP + Rogue DHCP Spoofing)',
    attackToggleLabel: 'Run ARP Poison + Rogue DHCP + Spoofed Source IP',
    defenseToggleLabel: 'Enable DHCP Snooping + DAI + IP Source Guard',
    normalExplanation: '1. DHCP Snooping records trusted IP<->MAC bindings -> 2. DAI verifies ARP against DB -> 3. IPSG enforces exact source IP/MAC on port!',
    attackExplanation: 'ALL 3 LAYER-2 ATTACKS SUCCEED: Rogue DHCP hands out fake DNS, ARP spoofs gateway traffic, IP spoofing bypasses host rules.',
    defenseExplanation: '3-LAYER L2 LOCKDOWN: Every forged packet fails against the dynamic trusted binding database immediately.',
    defaultLeftGauges: [
      { label: 'Rogue L2 Packet Acceptance Rate', normalPct: 100, attackPct: 0, limitNote: 'Always deploy DHCP Snooping first — DAI & IPSG depend on its binding DB!' },
    ],
  },
  'v2-c46-zt': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    testPacket: { proto: 'TCP', src: '10.0.50.14', dstPort: '443' },
    testPackets: [
      { label: 'Unverified Device Posture (:443)', pkt: { proto: 'TCP', src: '10.0.50.14', dstPort: '443' } },
      { label: 'Healthy Identity + Compliant EDR (:443)', pkt: { proto: 'TCP', src: '192.168.10.5', dstPort: '443' } },
    ],
    rules: [
      { id: 'ZT1', action: 'DENY', proto: 'TCP', src: '10.0.50.0/24', dstPort: 'ANY', note: 'Deny Missing MFA / Unhealthy Device Posture' },
      { id: 'ZT2', action: 'ALLOW', proto: 'TCP', src: '192.168.10.0/24', dstPort: '443', note: 'Permit Least-Privilege Specific App Only' },
    ],
  },
  'v2-c46-nac': {
    primitive: 'state-machine',
    mode: 'fsm',
    initialState: 'UNAUTH',
    states: [
      { id: 'UNAUTH', label: '1. Port Unauth (Drop)', summary: '802.1X holds port closed until identity or MAB checked.' },
      { id: 'QUARANTINE', label: '2. Quarantine VLAN 99', summary: 'Outdated OS/Missing EDR gets Remediation Portal + WSUS access ONLY!' },
      { id: 'CORP', label: '3. Dynamic Corp VLAN 10', summary: 'Passed Identity + Healthy Posture -> full authorized access.' },
    ],
    transitions: [
      { from: 'UNAUTH', event: 'Valid User, Outdated EDR', to: 'QUARANTINE', reason: 'Posture check failed -> quarantined away from prod!' },
      { from: 'QUARANTINE', event: 'Patch Applied + Re-Verify', to: 'CORP', reason: 'CoA (Change of Authorization) shifts switch port to Corp VLAN!' },
      { from: 'UNAUTH', event: 'Compliant Auth + Cert', to: 'CORP', reason: 'Clean onboarding directly to Corp VLAN.' },
    ],
  },
};
