import type { ChapterVisualizerPack } from '../../types/visualExplorer';
import { buildScenario, NET_SOC_NODES } from './builders';

export const NETWORKING_VOL2_PACKS: Record<string, ChapterVisualizerPack> = {
  'networking-vol2-ch22': {
    chapterId: 'networking-vol2-ch22',
    scenarios: [
      buildScenario({
        id: 'net22-dns',
        tabLabel: 'Topic 1: DNS Resolution (Recursive -> Auth)',
        isImportant: true,
        kind: 'packet',
        acronym: 'DNS',
        fullName: 'Domain Name System (Port 53 UDP/TCP)',
        osiLayer: 7,
        overview: 'Translates human domains (example.com) into IPv4/IPv6 addresses via Recursive Resolver, Root, TLD, and Authoritative servers.',
        specs: [
          { label: 'PORT', value: 'UDP 53 (Queries) / TCP 53 (Zone/Large)' },
          { label: 'RECORDS', value: 'A, AAAA, CNAME, MX, TXT, PTR' },
          { label: 'SECURITY', value: 'DNSSEC (Signatures) / DoH (443)' },
        ],
        steps: [
          {
            title: 'RECURSIVE QUERY -> RESOLVER',
            subtitle: 'Client asks 8.8.8.8 for A record of example.com',
            detail: 'Client checks local hosts/cache first; on miss, sends UDP 53 query to recursive resolver.',
            samjho: 'Browser phonebook (8.8.8.8) se puchhta hai "example.com ka IP number kya hai?"',
            from: 'c',
            to: 'r',
            linkLabel: 'UDP:53 Query A example.com',
            proto: 'DNS',
            tone: 'blue',
            size: '75 B',
            inspector: {
              summary: 'DNS Standard Query asking for IPv4 A record.',
              layers: [
                { name: 'Ethernet II', bytes: 14, color: 'teal' },
                { name: 'IPv4', bytes: 20, color: 'blue' },
                { name: 'UDP', bytes: 8, color: 'green' },
                { name: 'DNS', bytes: 33, color: 'amber' },
              ],
              fields: [
                { layer: 'DNS', name: 'QNAME', value: 'example.com', note: 'Target domain being resolved' },
                { layer: 'DNS', name: 'QTYPE', value: 'A (1)', note: 'IPv4 address record (28 = AAAA IPv6)' },
              ],
            },
          },
          {
            title: 'RESOLVER ITERATES ROOT -> TLD -> AUTH',
            subtitle: 'Authoritative NS returns 203.0.113.10 (TTL=300s)',
            detail: 'Resolver walks Root (.) -> .com TLD -> Authoritative server and caches response for TTL seconds.',
            samjho: 'Resolver Root -> .com -> Authoritative server se exact IP laakar cache mein save kar leta hai.',
            from: 'r',
            to: 's',
            linkLabel: 'Root -> .com -> Auth A=203.0.113.10',
            proto: 'DNS-REP',
            tone: 'green',
            size: '91 B',
          },
        ],
      }),
      buildScenario({
        id: 'net22-dhcp-dora',
        tabLabel: 'Topic 2: DHCP DORA (IP Lease)',
        isImportant: true,
        kind: 'packet',
        acronym: 'DHCP DORA',
        fullName: 'Dynamic Host Configuration Protocol (Discover-Offer-Request-Ack)',
        osiLayer: 7,
        overview: 'New client obtains IP, Subnet Mask, Gateway, and DNS automatically in 4 broadcast/unicast messages (UDP 67/68).',
        specs: [
          { label: 'PORTS', value: 'Client UDP 68 <-> Server UDP 67' },
          { label: '4 STEPS', value: 'Discover -> Offer -> Request -> Ack' },
          { label: 'ATTACK / DEF', value: 'Rogue DHCP -> DHCP Snooping (Trust Port)' },
        ],
        steps: [
          { title: 'D + O (DISCOVER -> OFFER)', subtitle: 'Client broadcasts 0.0.0.0, Server offers 192.168.1.50', detail: 'Client has no IP yet so sends L2/L3 broadcast; DHCP server proposes an available lease.', samjho: 'Discover: "Koi IP de do!" -> Offer: "Ye lo 192.168.1.50 chalega?"', from: 'c', to: 'r', linkLabel: 'Discover -> Offer (.50)', proto: 'DORA-1', tone: 'amber', size: '342 B' },
          { title: 'R + A (REQUEST -> ACK)', subtitle: 'Client accepts .50, Server confirms lease + Gateway/DNS', detail: 'Client broadcasts Request so other DHCP servers withdraw offers; Server replies with DHCP ACK.', samjho: 'Request: "Haan .50 lock karo!" -> Ack: "Done! Ye lo Gateway aur DNS bhi."', from: 'r', to: 'c', linkLabel: 'Request -> ACK (Lease OK)', proto: 'DORA-2', tone: 'green', size: '342 B' },
        ],
      }),
      buildScenario({
        id: 'net22-mixed-boot',
        tabLabel: 'Mixed: DHCP DORA -> DNS -> NTP/Syslog',
        isMixed: true,
        kind: 'packet',
        acronym: 'CORE SVCS',
        fullName: 'First-Boot Services: DHCP IP -> DNS Lookup -> NTP Sync -> Syslog',
        osiLayer: 7,
        overview: 'How all Chapter 22 core infrastructure protocols work together when a fresh endpoint joins the network.',
        specs: [
          { label: '1. DHCP', value: 'Assigns IP + GW + DNS (67/68)' },
          { label: '2. DNS', value: 'Resolves hostnames (53)' },
          { label: '3. NTP + SYSLOG', value: 'Syncs UTC clocks (123) for logs (514)' },
        ],
        steps: [
          { title: 'DHCP LEASE OBTAINED', subtitle: 'IP 192.168.1.50 + DNS 8.8.8.8', detail: 'Host gets network identity.', samjho: 'Step 1: DHCP se IP aur DNS mila.', from: 'c', to: 'r', linkLabel: 'DHCP ACK', proto: 'DHCP', tone: 'amber', size: '342 B' },
          { title: 'DNS + NTP TIME SYNC', subtitle: 'Resolves pool.ntp.org and syncs UTC clock (UDP 123)', detail: 'Accurate UTC timestamps are critical for SIEM log correlation.', samjho: 'Step 2: DNS se server mila aur NTP (123) se ghadi UTC par sync hui.', from: 'c', to: 's', linkLabel: 'DNS:53 + NTP:123', proto: 'NTP', tone: 'blue', size: '76 B' },
          { title: 'SYSLOG AUDIT SHIPPED', subtitle: 'Device sends timestamped log to SIEM (UDP/TCP 514)', detail: 'Normalized syslog events arrive with exact synced UTC timestamps.', samjho: 'Step 3: Sahi time ke saath Syslog (514) SIEM mein pahunchta hai!', from: 'r', to: 's', linkLabel: 'Syslog -> SIEM:514', proto: 'SYSLOG', tone: 'green', size: '180 B' },
        ],
      }),
    ],
  },

  'networking-vol2-ch24': {
    chapterId: 'networking-vol2-ch24',
    scenarios: [
      buildScenario({
        id: 'net24-http',
        tabLabel: 'Topic 1: HTTP Request, Methods & Status Codes',
        isImportant: true,
        matchKeywords: ['24.', 'http', 'status code', 'method', 'user-agent', 'x-forwarded-for'],
        kind: 'packet',
        acronym: 'HTTP',
        fullName: 'HTTP/1.1 Methods, Headers, Redirects & Status Attribution',
        osiLayer: 7,
        overview: 'Stateless text protocol over TCP 80 (or TLS 443). Every exchange pairs a Method + Host header with a 3-digit status code.',
        specs: [
          { label: 'METHODS', value: 'GET (Read), POST (Submit), HEAD, PUT, DELETE' },
          { label: 'STATUS', value: '2xx OK, 3xx Redirect, 4xx Client Err, 5xx Server Err' },
          { label: 'PROXY TRACE', value: 'Check `X-Forwarded-For` to find real client IP behind CDN!' },
        ],
        interactiveModes: [
          {
            id: 'http-302-403',
            label: 'Compare: 200 vs 302 vs 403/500',
            status: 'compare',
            badge: 'HTTP TELEMETRY CLUES',
            summary: 'SOC scans HTTP status codes: burst of 404/403 = directory brute-forcing (`gobuster`); 500 spikes = SQLi/app crash attempt; 302 = login/phish redirect.',
            samjho: 'Logs mein lagatar 404 matlab koi hidden folders scan kar raha hai; 500 matlab payload ne app crash ki; 301/302 matlab browser ko doosre URL par bheja!',
            highlightNodes: ['c', 's'],
            activeLinks: [{ from: 's', to: 'c', label: 'Status: 403/404 Scan Trace', attack: true }],
          },
        ],
        compareMatrix: {
          title: 'HTTP Status Code Ranges for SOC & Web Triage',
          headers: ['Range', 'Meaning', 'Examples', 'Investigation Clue'],
          rows: [
            ['2xx', 'Success', '200 OK, 204 No Content', 'Confirmed request succeeded / data returned'],
            ['3xx', 'Redirect', '301 Moved, 302 Found', 'Check Location header for open-redirect / phishing!'],
            ['4xx', 'Client Error', '401 Unauth, 403 Forbidden, 404', 'Auth brute-force (401) or web enumeration (404)'],
            ['5xx', 'Server Error', '500 Internal Error, 502 Bad GW', 'Exploit crash / SSRF / upstream timeout'],
          ],
        },
        steps: [
          {
            title: 'HTTP GET / REQUEST',
            subtitle: 'Browser sends GET /login HTTP/1.1 + Host + User-Agent',
            detail: 'Client sends plaintext HTTP request (inside TLS if HTTPS) across established TCP socket.',
            samjho: 'Browser Server se bolta hai "Mujhe /login page do" — saath mein Host aur User-Agent header bhejta hai.',
            from: 'c',
            to: 's',
            linkLabel: 'GET /login HTTP/1.1',
            proto: 'HTTP-REQ',
            tone: 'amber',
            size: '484 B',
          },
          {
            title: 'HTTP/1.1 200 OK RESPONSE',
            subtitle: 'Server returns 200 OK + Content-Type + HTML Body',
            detail: 'Response includes security headers (HSTS, CSP) and payload body.',
            samjho: '200 OK matlab sab sahi mila! 404 = nahi mila, 403 = mana hai, 500 = server crash.',
            from: 's',
            to: 'c',
            linkLabel: '200 OK (text/html)',
            proto: 'HTTP-200',
            tone: 'purple',
            size: '1280 B',
          },
        ],
      }),
    ],
  },

  'networking-vol2-ch25': {
    chapterId: 'networking-vol2-ch25',
    scenarios: [
      buildScenario({
        id: 'net25-tls13',
        tabLabel: 'Topic 1: TLS 1.3 1-RTT Handshake + Cert Verification Faults',
        isImportant: true,
        matchKeywords: ['25.', 'tls', 'ssl', 'certificate', 'pki', 'x.509', 'sni', 'ecdhe'],
        kind: 'packet',
        acronym: 'TLS 1.3',
        fullName: 'Transport Layer Security 1.3 & PKI Chain Verification',
        osiLayer: 6,
        overview: 'TLS 1.3 cuts handshake latency to 1 RTT, enforces Forward Secrecy (ECDHE), and encrypts the Server Certificate.',
        specs: [
          { label: 'HANDSHAKE', value: '1-RTT (ClientHello + KeyShare -> ServerHello)' },
          { label: 'FORWARD SECRECY', value: 'Ephemeral ECDHE (old captures stay safe)' },
          { label: 'PKI CHAIN', value: 'Leaf Cert -> Intermediate CA -> Trusted Root CA' },
        ],
        interactiveModes: [
          {
            id: 'bad-cert',
            label: 'Fault: MitM Self-Signed Cert',
            status: 'fault',
            badge: 'TLS ALERT BAD_CERTIFICATE',
            summary: 'Attacker intercepts TCP and presents a fake self-signed cert for `bank.com`. Browser fails Root CA signature chain check & aborts BEFORE sending password!',
            samjho: 'Agar koi attacker beech mein nakli certificate dikhaye, to Browser Root CA check fail hote hi Red Warning dekar password bhejne se rok deta hai!',
            highlightNodes: ['c', 's'],
            brokenLinks: [{ from: 's', to: 'c', label: 'Untrusted CA -> Abort!' }],
          },
          {
            id: 'tls13-ok',
            label: 'Valid TLS 1.3 1-RTT',
            status: 'healthy',
            badge: 'AEAD SECURE CHANNEL',
            summary: 'Client verifies Root CA + SAN domain + date expiry, derives ephemeral AES-GCM key via ECDHE, and unlocks HTTPS.',
            samjho: 'CA sign + domain name + expiry date teeno pass hone par hi padlock lock hota hai.',
            highlightNodes: ['c', 's'],
            activeLinks: [{ from: 'c', to: 's', label: '🔒 TLS 1.3 Validated', encrypted: true }],
          },
        ],
        steps: [
          { title: 'CLIENT HELLO + KEY SHARE', subtitle: 'SNI=example.com + TLS 1.3 Ciphers + ECDHE PubKey', detail: 'Client sends supported cipher suites and its ephemeral public key right in message 1.', samjho: 'TLS 1.3 mein Client pehli hi baar mein apni ECDHE chabi aur SNI domain bhej deta hai (fast 1-RTT!).', from: 'c', to: 's', linkLabel: 'ClientHello (SNI + KeyShare)', proto: 'TLS-CH', tone: 'amber', size: '512 B' },
          { title: 'SERVER HELLO + ENCRYPTED CERT', subtitle: 'Server derives session keys, sends Cert + Finished', detail: 'Server sends KeyShare, then IMMEDIATELY encrypts Certificate, CertificateVerify, and Finished!', samjho: 'Server Hello ke turant baad sab encrypted ho jata hai — Certificate check karke browser verify karta hai ki site asli hai!', from: 's', to: 'c', linkLabel: 'ServerHello + Encrypted Cert', encrypted: true, proto: 'TLS-SH', tone: 'teal', size: '1514 B' },
          { title: 'APPLICATION DATA (AEAD)', subtitle: 'AES-GCM / ChaCha20 encrypted HTTP traffic', detail: 'Client verifies CA chain + sends Finished; encrypted HTTPS data flows.', samjho: 'Ab tala lock ho gaya — beech mein koi ISP ya attacker data padh nahi sakta!', from: 'c', to: 's', linkLabel: '🔒 AEAD Encrypted Data', encrypted: true, proto: 'HTTPS', tone: 'green', size: '484 B' },
        ],
      }),
    ],
  },

  'networking-vol2-ch31': {
    chapterId: 'networking-vol2-ch31',
    scenarios: [
      buildScenario({
        id: 'net31-wpa3',
        tabLabel: 'Topic 1: WPA2/WPA3 4-Way Handshake & Evil Twin',
        isImportant: true,
        kind: 'packet',
        acronym: 'WPA3',
        fullName: 'Wireless Security: SAE/Dragonfly, 4-Way Handshake & Rogue AP',
        osiLayer: 2,
        overview: 'WPA3 replaces PSK pre-shared key exchange with SAE (resistant to offline dictionary cracking) + Protected Management Frames (PMF).',
        specs: [
          { label: 'WPA2 RISK', value: 'Offline 4-way handshake capture cracking' },
          { label: 'WPA3 FIX', value: 'SAE (Dragonfly) + Mandatory PMF (802.11w)' },
          { label: 'ENTERPRISE', value: '802.1X + RADIUS (Per-user credentials)' },
        ],
        steps: [
          { title: 'WPA3 SAE COMMIT & CONFIRM', subtitle: 'Mutual zero-knowledge key exchange', detail: 'Even passive sniffers capturing the exchange cannot brute-force the Wi-Fi password offline.', samjho: 'WPA2 ka handshake sniff karke offline password crack ho sakta tha — WPA3 SAE isko block kar deta hai!', from: 'c', to: 'r', linkLabel: 'SAE Exchange (No Offline Crack)', encrypted: true, proto: 'WPA3', tone: 'teal', size: '128 B' },
          { title: '4-WAY EAPOL PTK INSTALL', subtitle: 'Derives unique per-session PTK + GTK', detail: 'AP and client verify PMK and install unique Pairwise Transient Keys.', samjho: 'Har device ko apni alag session key (PTK) milti hai, aur PMF deauth attacks ko rokta hai.', from: 'r', to: 's', linkLabel: 'EAPOL 4-Way PTK OK', encrypted: true, proto: 'EAPOL', tone: 'green', size: '99 B' },
        ],
      }),
    ],
  },

  'networking-vol2-ch35': {
    chapterId: 'networking-vol2-ch35',
    scenarios: [
      buildScenario({
        id: 'net35-fw',
        tabLabel: 'Topic 1: Stateless ACL vs Stateful Firewall',
        isImportant: true,
        kind: 'packet',
        acronym: 'FIREWALL',
        fullName: 'Stateless Packet Filter vs Stateful Connection Table',
        osiLayer: 4,
        overview: 'Stateless firewalls check every packet blindly; Stateful firewalls track active sessions (ESTABLISHED/RELATED) in a state table.',
        specs: [
          { label: 'STATELESS', value: 'Per-packet L3/L4 rule (needs explicit return rule)' },
          { label: 'STATEFUL', value: 'Tracks 5-tuple state; auto-allows valid replies' },
          { label: 'NGFW', value: 'Adds L7 App-ID, TLS inspection, IPS' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'OUTBOUND ALLOWED + STATE CREATED', subtitle: 'Internal host initiates HTTPS :443', detail: 'Stateful firewall permits outbound :443 and records 5-tuple in state table.', samjho: 'Andar se bahar 443 kholte hi Firewall apni diary mein likh leta hai "ye session valid hai".', from: 'srv', to: 'fw', linkLabel: 'Outbound :443 (State Added)', proto: 'STATE-ADD', tone: 'green', size: '66 B' },
          { title: 'UNSOLICITED INBOUND BLOCKED', subtitle: 'External attacker sends unsolicited ACK/SYN', detail: 'No matching state table entry exists, so firewall drops packet and logs to SIEM.', samjho: 'Agar bahar se koi bina invitation ke ghusne ki koshish kare, state table mein entry na hone se turant DROP!', from: 'atk', to: 'fw', linkLabel: 'No State -> DROP + Log', attack: true, proto: 'DENY', tone: 'rose', size: '60 B' },
        ],
      }),
    ],
  },

  'networking-vol2-ch42': {
    chapterId: 'networking-vol2-ch42',
    scenarios: [
      buildScenario({
        id: 'net42-pat',
        tabLabel: 'Topic 1: PAT (NAT Overload) Translation Table',
        isImportant: true,
        kind: 'packet',
        acronym: 'NAT / PAT',
        fullName: 'Network & Port Address Translation (RFC 1918 -> Public IP)',
        osiLayer: 3,
        overview: 'PAT maps thousands of private RFC 1918 hosts to 1 public IP by rewriting Source IP AND assigning unique Source Ports.',
        specs: [
          { label: 'STATIC NAT', value: '1:1 Private <-> Public (DMZ Servers)' },
          { label: 'PAT (OVERLOAD)', value: 'Many:1 via unique Src Port' },
          { label: 'SOC NOTE', value: 'Must log NAT table to map Public IP -> Host!' },
        ],
        steps: [
          { title: 'PRIVATE -> PUBLIC TRANSLATION', subtitle: '192.168.1.10:5001 -> 203.0.113.5:41002', detail: 'Router rewrites Src IP & Src Port and stores mapping in NAT translation table.', samjho: 'Ghar ke 10 phones ko Router ek hi Public IP deta hai, par sabke aage alag Port number chipka kar yaad rakhta hai!', from: 'c', to: 'r', linkLabel: '192.168.1.10:5001 -> NAT', proto: 'PAT-OUT', tone: 'amber', size: '64 B' },
          { title: 'RETURN REPLY REVERSE MAPPING', subtitle: '203.0.113.5:41002 -> 192.168.1.10:5001', detail: 'Server replies to 203.0.113.5:41002; Router looks up port 41002 and forwards to .10.', samjho: 'Reply aane par Router port 41002 dekh kar sahi laptop (.10) ko packet de deta hai.', from: 'r', to: 'c', linkLabel: 'Reverse NAT -> .10', proto: 'PAT-IN', tone: 'green', size: '256 B' },
        ],
      }),
    ],
  },

  'networking-vol2-ch45': {
    chapterId: 'networking-vol2-ch45',
    scenarios: [
      buildScenario({
        id: 'net45-ipsec',
        tabLabel: 'Topic 1: IPsec IKEv2 + ESP Tunnel Mode',
        isImportant: true,
        kind: 'packet',
        acronym: 'IPSEC VPN',
        fullName: 'IKEv2 Key Exchange & ESP Encrypted Tunnel',
        osiLayer: 3,
        overview: 'Site-to-site IPsec encrypts entire original IP packets inside a new outer IP header using ESP (IP Protocol 50).',
        specs: [
          { label: 'IKEv2', value: 'UDP 500 / 4500 (NAT-T)' },
          { label: 'ESP', value: 'IP Proto 50 (Encrypt + Auth)' },
          { label: 'TUNNEL MODE', value: 'New Outer IP + ESP + Original IP Packet' },
        ],
        steps: [
          { title: 'IKEv2 SA NEGOTIATION', subtitle: 'UDP 500/4500 establishes IPsec keys', detail: 'Peers authenticate (Cert/PSK) and agree on encryption (AES-GCM) & DH group.', samjho: 'Pehle dono VPN gateways UDP 500/4500 par surakshit tunnel ki chabiyaan fix karte hain.', from: 'c', to: 'r', linkLabel: 'IKEv2 SA (UDP 500/4500)', proto: 'IKEv2', tone: 'blue', size: '240 B' },
          { title: 'ESP ENCRYPTED TRANSIT', subtitle: 'Original packet wrapped inside ESP (Proto 50)', detail: 'Inner 10.1.0.5 -> 10.2.0.8 is completely hidden from ISP routers.', samjho: 'Asli packet par ESP (Proto 50) ka locker lag jata hai — ISP ko sirf outer gateway IPs dikhte hain!', from: 'r', to: 's', linkLabel: '🔒 ESP Proto 50 Tunnel', encrypted: true, proto: 'ESP', tone: 'teal', size: '310 B' },
        ],
      }),
    ],
  },

  'networking-vol2-ch26': {
    chapterId: 'networking-vol2-ch26',
    scenarios: [
      buildScenario({
        id: 'net26-smtp-relay',
        tabLabel: 'Topic 1: SMTP Relay + TLS (25 / 587) vs IMAP/POP3',
        isImportant: true,
        kind: 'packet',
        acronym: 'SMTP / IMAP',
        fullName: 'Email Delivery Flow (MUA -> MSA 587 -> MX 25 -> IMAP 993)',
        osiLayer: 7,
        overview: 'Sending uses SMTP (Client submits via 587 STARTTLS, servers relay via MX Port 25); reading syncs folders via IMAP (993) or downloads & deletes via POP3 (995).',
        specs: [
          { label: 'SUBMIT / RELAY', value: 'SMTP 587 (Client Auth) | Port 25 (MX <-> MX)' },
          { label: 'READ MAIL', value: 'IMAP 993 (Synced Folders) | POP3 995 (Download)' },
          { label: 'SECURITY', value: 'STARTTLS + Auth Header Check' },
        ],
        steps: [
          { title: 'MUA SUBMISSION (SMTP :587)', subtitle: 'Sender authenticates & sends message to Outbound MTA', detail: 'User mail client authenticates via SMTP AUTH over TLS on port 587.', samjho: 'Email bhejne ke liye aapka app Port 587 par apne Mail Server ko letter deta hai.', from: 'c', to: 'r', linkLabel: 'SMTP :587 AUTH+STARTTLS', encrypted: true, proto: 'SMTP-587', tone: 'blue', size: '1.8 KB' },
          { title: 'MX DNS LOOKUP -> SERVER RELAY (:25)', subtitle: 'Queries recipient MX record and relays over Port 25', detail: 'Sending MTA looks up destination domain MX record and hands off mail over SMTP Port 25.', samjho: 'Sender server destination ka MX record DNS se nikal kar Port 25 par mail drop karta hai.', from: 'r', to: 's', linkLabel: 'MX Relay (SMTP :25)', proto: 'MX-25', tone: 'amber', size: '2.1 KB' },
          { title: 'RECIPIENT SYNCS MAILBOX (IMAP :993)', subtitle: 'Multi-device TLS folder sync via IMAPS Port 993', detail: 'Unlike legacy POP3, IMAP keeps mail & folder flags synced across phone and laptop.', samjho: 'Receive side par phone/laptop IMAP 993 par server ke folders ke saath sync rehte hain.', from: 's', to: 'c', linkLabel: '🔒 IMAPS :993 Folder Sync', encrypted: true, proto: 'IMAPS', tone: 'green', size: '2.4 KB' },
        ],
      }),
      buildScenario({
        id: 'net26-spf-dkim-dmarc',
        tabLabel: 'Topic 2: Anti-Spoofing (SPF + DKIM + DMARC)',
        isImportant: true,
        kind: 'packet',
        acronym: 'DMARC GATE',
        fullName: 'Phishing & Spoofing Defense Pipeline (SPF -> DKIM -> DMARC)',
        osiLayer: 7,
        overview: 'SPF checks sender IP allowlist in DNS TXT, DKIM verifies cryptographic signature of body/headers, DMARC enforces policy (reject/quarantine) & domain alignment.',
        specs: [
          { label: 'SPF', value: 'DNS TXT checks Envelope From IP allowlist' },
          { label: 'DKIM', value: 'RSA/Ed25519 Signature on Header+Body' },
          { label: 'DMARC', value: 'Alignment + Policy: p=none / quarantine / reject' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'SPF CHECK (IP vs DNS TXT)', subtitle: 'Spoofed IP 198.51.100.45 not in v=spf1 record -> FAIL', detail: 'Receiving MTA checks DNS TXT SPF record for the MAIL FROM domain.', samjho: 'SPF puchhta hai: "Kya is server IP ko bank.com ke naam se mail bhejne ki permission hai?" Fake IP FAIL!', from: 'atk', to: 'fw', linkLabel: 'SPF=FAIL (IP Mismatch)', attack: true, proto: 'SPF-FAIL', tone: 'rose', size: '1.2 KB' },
          { title: 'DKIM + DMARC p=reject -> SOC ALERT', subtitle: 'Signature invalid + unaligned From header -> REJECT', detail: 'DMARC policy `p=reject` blocks spoofed CEO phishing email before Inbox delivery and sends RUA telemetry.', samjho: 'DKIM sign + DMARC alignment fail hote hi spoofed mail Inbox se pehle hi REJECT ho jata hai!', from: 'fw', to: 'siem', linkLabel: 'DMARC p=reject -> Alert', proto: 'DMARC', tone: 'amber', size: '480 B' },
        ],
      }),
      buildScenario({
        id: 'net26-mixed-phish',
        tabLabel: 'Mixed: All Topics (Full Email Trace + Header Triage)',
        isMixed: true,
        kind: 'packet',
        acronym: 'EMAIL SOC',
        fullName: 'End-to-End Email Header Trace & Phishing Forensics',
        osiLayer: 7,
        overview: 'Combines SMTP hop tracing (`Received:` bottom-to-top), Authentication-Results (`spf/dkim/dmarc`), and Return-Path vs Visible From spoofing checks.',
        specs: [
          { label: 'RULE #1', value: 'Read Received headers BOTTOM -> TOP!' },
          { label: 'SPOOF TRAP', value: 'Visible From != Return-Path / Reply-To' },
          { label: 'VERDICT', value: 'Quarantine & extract malicious URL/attachment hash' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'INSPECT RECEIVED HOPS (BOTTOM -> TOP)', subtitle: 'True origin IP found in lowest external Received header', detail: 'Top Received headers belong to your own gateway; the lowest hop reveals the true sending MTA.', samjho: 'Email headers hamesha NICHE se UPAR padhe jate hain — sabse niche wala external hop asli sender batata hai!', from: 'atk', to: 'fw', linkLabel: 'Received: bottom -> top', proto: 'HEADER', tone: 'blue', size: '1.9 KB' },
          { title: 'CHECK RETURN-PATH & AUTH-RESULTS', subtitle: 'SPF=softfail, DKIM=none, Reply-To=attacker@evil.xyz', detail: 'Mismatch between Display Name, Header From, and Return-Path confirms Business Email Compromise attempt.', samjho: 'Display name "Boss" ho par Reply-To aur SPF fail ho -> 100% Phishing! Gateway se block + SIEM quarantine.', from: 'fw', to: 'siem', linkLabel: 'Quarantine + IOC Extract', attack: true, proto: 'PHISH-IR', tone: 'rose', size: '640 B' },
        ],
      }),
    ],
  },

  'networking-vol2-ch27': {
    chapterId: 'networking-vol2-ch27',
    scenarios: [
      buildScenario({
        id: 'net27-ssh-tunnel',
        tabLabel: 'Topic 1: SSH Keys, Port 22 & Telnet Risk',
        isImportant: true,
        kind: 'packet',
        acronym: 'SSH v2',
        fullName: 'SSH Port 22 Encrypted Session vs Cleartext Telnet (23)',
        osiLayer: 7,
        overview: 'Telnet (TCP 23) sends passwords in plaintext; SSH (TCP 22) verifies host fingerprint + negotiates encrypted session + Ed25519 key auth.',
        specs: [
          { label: 'TELNET (23)', value: 'Cleartext credentials — Sniffer captures password!' },
          { label: 'SSH (22)', value: 'Diffie-Hellman Key Exchange + Ed25519 Auth' },
          { label: 'HARDENING', value: 'Disable Root Login + PasswordAuthentication no' },
        ],
        steps: [
          { title: 'HOST KEY + KEX (PORT 22)', subtitle: 'Server proves identity via known_hosts fingerprint', detail: 'Client checks `~/.ssh/known_hosts` to prevent MitM spoofing before key exchange completes.', samjho: 'First connect par fingerprint verify hota hai taaki beech mein koi fake SSH server na baitha ho!', from: 'c', to: 'r', linkLabel: 'SSH KEX + Host Key Verify', encrypted: true, proto: 'SSH-KEX', tone: 'blue', size: '512 B' },
          { title: 'ED25519 KEY SIGNATURE AUTH', subtitle: 'Private key signs server challenge (no password sent)', detail: 'Client signs nonce with private key; server validates with `~/.ssh/authorized_keys`.', samjho: 'Public-Private key signature se login hota hai — wire par password kabhi nahi bheja jata!', from: 'r', to: 's', linkLabel: '🔒 Ed25519 Encrypted Shell', encrypted: true, proto: 'SSH-AUTH', tone: 'green', size: '256 B' },
        ],
      }),
      buildScenario({
        id: 'net27-rdp-nla',
        tabLabel: 'Topic 2: RDP (TCP/UDP 3389), NLA & Brute-Force Defense',
        isImportant: true,
        kind: 'packet',
        acronym: 'RDP / NLA',
        fullName: 'Remote Desktop Protocol (3389) + Network Level Authentication',
        osiLayer: 7,
        overview: 'RDP should never be exposed directly to the public internet; always require VPN/Bastion + Network Level Authentication (NLA) + MFA.',
        specs: [
          { label: 'PORT', value: 'TCP/UDP 3389 (Exposed 3389 = Ransomware Magnet)' },
          { label: 'NLA', value: 'Authenticates user via CredSSP BEFORE graphical session starts' },
          { label: 'SOC EVENTS', value: 'Windows 4625 Brute -> 4624 Type 10 / 4778' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'EXPOSED 3389 BRUTE-FORCE', subtitle: 'Scanner hammers TCP 3389 from external IP', detail: 'Bots constantly spray default credentials against public RDP port 3389.', samjho: 'Internet par seedha 3389 kholna ransomware attackers ko ghar bulane jaisa hai!', from: 'atk', to: 'fw', linkLabel: 'Spray TCP:3389 -> Block', attack: true, proto: 'RDP-SCAN', tone: 'rose', size: '120 B' },
          { title: 'VPN BASTION + NLA VERIFIED', subtitle: 'Authorized admin connects via VPN -> NLA + Event 4624 Type 10 logged', detail: 'Firewall permits 3389 only from VPN jump subnet and logs Type 10 logon to SIEM.', samjho: 'RDP hamesha VPN/Bastion ke peeche aur NLA on karke chalana chahiye!', from: 'fw', to: 'siem', linkLabel: 'VPN + NLA + Event 4624', proto: 'RDP-SAFE', tone: 'green', size: '310 B' },
        ],
      }),
      buildScenario({
        id: 'net27-mixed-remote',
        tabLabel: 'Mixed: All Topics (SSH Tunnels vs Hardened Bastion)',
        isMixed: true,
        kind: 'packet',
        acronym: 'REMOTE OPS',
        fullName: 'SSH Port Forwarding (-L / -D) vs Secure Jump Host Architecture',
        osiLayer: 7,
        overview: 'How admins securely reach internal web dashboards (`ssh -L`) AND why SOC hunts unauthorized outbound SSH/SOCKS tunnels (`ssh -D / -R`).',
        specs: [
          { label: 'LOCAL FWD (-L)', value: 'Forwards localhost port through encrypted SSH jump' },
          { label: 'REVERSE (-R)', value: 'Red-team persistence risk: opens internal port outside!' },
          { label: 'TELEMETRY', value: 'Monitor long-lived Port 22 outbound + ssh_config' },
        ],
        steps: [
          { title: 'JUMP HOST ENCRYPTED TUNNEL', subtitle: 'ssh -L 8443:10.10.20.15:443 jumpbox -> Internal Web', detail: 'Traffic wraps inside encrypted SSH session across untrusted WAN.', samjho: 'Admin internal server tak `ssh -L` encrypted tunnel se safely pahunchta hai.', from: 'c', to: 'r', linkLabel: '🔒 SSH Bastion Tunnel', encrypted: true, proto: 'SSH-FWD', tone: 'teal', size: '512 B' },
          { title: 'DETECT UNAUTHORIZED REVERSE TUNNEL (-R)', subtitle: 'SOC flags rogue outbound SSH server from endpoint', detail: 'Endpoint initiating persistent SSH -R to unknown ASN triggers containment alert.', samjho: 'Agar andar ki machine se bahar `ssh -R` tunnel khule, to ye C2 pivot ho sakta hai — SOC turant block karta hai!', from: 'r', to: 's', linkLabel: 'Inspect / Terminate Rogue -R', attack: true, proto: 'TUNNEL-IR', tone: 'amber', size: '180 B' },
        ],
      }),
    ],
  },
  'networking-vol2-ch28': {
    chapterId: 'networking-vol2-ch28',
    scenarios: [
      buildScenario({
        id: 'net28-files-dir',
        tabLabel: 'Topic 1: FTP/SFTP/TFTP, SMB (445) & LDAP (389/636)',
        isImportant: true,
        matchKeywords: ['28.', 'ftp', 'sftp', 'tftp', 'smb', 'ldap', 'ldaps'],
        kind: 'packet',
        acronym: 'SMB / LDAP',
        fullName: 'File Transfer Security (FTP vs SFTP), SMBv3 (445) & LDAPS (636)',
        osiLayer: 7,
        overview: 'Legacy FTP (21) & LDAP (389) leak plaintext logins; SFTP (22), SMBv3 Signing/Encryption (445), and LDAPS (636) secure files and directory auth.',
        specs: [
          { label: 'FILE', value: 'FTP 20/21 (Clear) | TFTP UDP 69 | SFTP 22 (SSH)' },
          { label: 'SHARING', value: 'SMB TCP 445 (WAN block mandatory! Enables Lateral Move)' },
          { label: 'DIRECTORY', value: 'LDAP 389 (Cleartext) vs LDAPS 636 (TLS)' },
        ],
        compareMatrix: {
          title: 'File & Directory Protocol Ports Security Matrix',
          headers: ['Protocol', 'Port', 'Encrypted?', 'SOC Risk / Rule'],
          rows: [
            ['FTP / TFTP', 'TCP 21 / UDP 69', 'NO (Cleartext)', 'Sniffable passwords; disable on WAN'],
            ['SFTP / FTPS', 'TCP 22 / TCP 990', 'YES', 'Standard encrypted file transfer'],
            ['SMB (CIFS)', 'TCP 445', 'SMBv3 AES optional', 'Block 445 outbound/WAN (Ransomware/Worm #1)'],
            ['LDAP / LDAPS', 'TCP 389 / 636', '389 No / 636 TLS', 'Enable LDAP Channel Binding & Signing'],
          ],
        },
        steps: [
          { title: 'SMB 445 LATERAL / RANSOMWARE VECTOR', subtitle: 'Block TCP 445 at perimeter & require SMB Signing inside LAN', detail: 'Attackers abuse unsigned SMB or PsExec admin shares (`ADMIN$`, `C$`) across unsegmented workstations.', samjho: 'TCP 445 (SMB) ko bahar Internet par hamesha block rakho — ransomware ek PC se poore office mein 445 se failta hai!', from: 'c', to: 'r', linkLabel: 'SMB :445 -> Restrict + Sign', attack: true, proto: 'SMB-445', tone: 'rose', size: '512 B' },
          { title: 'SFTP (22) + LDAPS (636) ENCRYPTED', subtitle: 'Replaces plaintext FTP & LDAP with TLS/SSH crypto', detail: 'Administrators migrate AD binds to LDAPS 636 and scripts to SFTP over SSH port 22.', samjho: 'Cleartext FTP/LDAP hata kar hamesha encrypted SFTP (22) aur LDAPS (636) use karein.', from: 'r', to: 's', linkLabel: '🔒 SFTP 22 + LDAPS 636', encrypted: true, proto: 'SEC-FILE', tone: 'green', size: '256 B' },
        ],
      }),
    ],
  },

  'networking-vol2-ch46': {
    chapterId: 'networking-vol2-ch46',
    scenarios: [
      buildScenario({
        id: 'net46-zerotrust',
        tabLabel: 'Topic 1: 802.1X NAC, Micro-Segmentation & Zero Trust',
        isImportant: true,
        matchKeywords: ['46.', 'zero trust', '802.1x', 'nac', 'segmentation', 'radius'],
        kind: 'packet',
        acronym: 'ZERO TRUST',
        fullName: 'Never Trust, Always Verify: 802.1X Switch NAC + Micro-Segmentation',
        osiLayer: 2,
        overview: 'Castle-and-moat perimeter defense fails once 1 laptop gets phished. Zero Trust authenticates EVERY port plug-in via 802.1X (RADIUS) and isolates workloads East-West.',
        specs: [
          { label: '802.1X ROLES', value: 'Supplicant (PC) -> Authenticator (Switch) -> Auth Server (RADIUS)' },
          { label: 'MICRO-SEG', value: 'Stop East-West lateral spread between workstations' },
        ],
        steps: [
          { title: '802.1X SWITCH PORT CHALLENGE (EAPOL)', subtitle: 'Unauthenticated laptop blocked until RADIUS verifies Cert/User', detail: 'Rogue laptop plugged into office wall jack gets quarantined in Guest VLAN with zero LAN access.', samjho: 'Office wall port mein koi anjaan laptop lagaye to 802.1X RADIUS se verify kiye bina switch entry nahi deta!', from: 'c', to: 'r', linkLabel: 'EAPOL -> RADIUS Verify', proto: '802.1X', tone: 'blue', size: '128 B' },
          { title: 'PER-APP LEAST PRIVILEGE ACCESS', subtitle: 'Grants temporary access ONLY to authorized app/port', detail: 'Lateral SMB/RDP scanning between desktops stays blocked regardless of inside IP.', samjho: 'Andar aane ke baad bhi sab kuch khula nahi rehta — har app/server ke liye alag permission (Zero Trust)!', from: 'r', to: 's', linkLabel: 'Verified Session (Least Priv)', encrypted: true, proto: 'ZTNA', tone: 'green', size: '256 B' },
        ],
      }),
    ],
  },
};
