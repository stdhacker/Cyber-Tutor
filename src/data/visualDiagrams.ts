import type { BookChapter, TrackId } from '../types/studio';

export interface VisualDiagramTopic {
  id: string;
  trackId: TrackId;
  title: string;
  subtitle: string;
  analogy: string;
  memoryHook: string;
  anchorKeywords: string[];
}

export const VISUAL_DIAGRAMS: VisualDiagramTopic[] = [
  // ================= NETWORKING VOL 1 & 2 (20 Distinct Drawings) =================
  {
    id: 'net-topologies-planes',
    trackId: 'networking',
    title: 'Visual Drawing: Network Topologies (Star, Mesh, Bus) & Client-Server',
    subtitle: 'How devices physically/logically connect + Control Plane vs Data Plane',
    analogy:
      'Star topology ek wheel hai: sabhi spokes (PCs) center hub/switch se judte hain. Mesh matlab har shehar direct sadak se juda hai (redundancy high!). Client customer hai aur Server waiter!',
    memoryHook: 'Control Plane = Maps & Routing Brain (OSPF/BGP) | Data Plane = Fast Packet Forwarding Hardware!',
    anchorKeywords: ['what is a computer network', 'topology', 'infrastructure', 'client-server', 'control plane', 'why networks'],
  },
  {
    id: 'net-datacomm-duplex',
    trackId: 'networking',
    title: 'Visual Drawing: 5 Elements of Data Comm & Duplex Modes',
    subtitle: 'Message -> Sender -> Medium -> Receiver + Protocol | Simplex vs Half vs Full-Duplex',
    analogy:
      'Simplex = TV Broadcast (sirf 1 taraf). Half-Duplex = Walkie-Talkie ("Over!" bolke baari se). Full-Duplex = Phone Call (dono ek saath bol sakte hain bina collision!).',
    memoryHook: '5 Elements: Message, Sender, Receiver, Medium, Protocol | Switches use Full-Duplex (Zero Collisions)!',
    anchorKeywords: ['five elements', 'duplex', 'transmission mode', 'protocols and communication', 'data, information'],
  },
  {
    id: 'net-osi-encap',
    trackId: 'networking',
    title: 'Visual Drawing: OSI 7-Layer Stack & Packet Encapsulation',
    subtitle: 'Data -> Segment (+TCP) -> Packet (+IP) -> Frame (+MAC+FCS) -> Bits on Wire',
    analogy:
      'Gift box analogy: App Data par TCP port slip (Segment), phir IP envelope (Packet), phir MAC box (Frame) lagta hai — receiver ek-ek layer khol ke padhta hai.',
    memoryHook: 'Bottom -> Top: "Please Do Not Throw Sausage Pizza Away" (1 Phys -> 7 App)',
    anchorKeywords: ['osi', 'layered model', 'tcp/ip', 'layer 1', 'layer 2', 'layer 3', 'layer 4'],
  },
  {
    id: 'net-cables-signals',
    trackId: 'networking',
    title: 'Visual Drawing: Copper vs Fiber, PoE & Bandwidth vs Latency',
    subtitle: 'UTP RJ45 (100m, EMI) vs Fiber Light (km, immune) | Bandwidth Width vs Latency Speed',
    analogy:
      'Bandwidth highway ki lanes ki chaudai hai (Mbps); Latency ek car ko A se B jaane mein laga time (ms). Fiber kaanch ke pipe mein laser light bhejta hai so bijli interference (EMI) zero!',
    memoryHook: 'Cat5e=1Gbps, Cat6a=10Gbps (100m) | T568B Pair Pinout | PoE carries DC power + Data on same cable!',
    anchorKeywords: ['twisted-pair', 'cable', 'fiber', 'poe', 'bandwidth', 'signal', 'modulation', 'multiplex'],
  },
  {
    id: 'net-ethernet-switch',
    trackId: 'networking',
    title: 'Visual Drawing: Ethernet II Frame & Switch MAC Learning Table',
    subtitle: 'Src/Dst MAC + EtherType + FCS | How Switch Learns Source MAC & Floods Unknowns',
    analogy:
      'Hub chilla ke sabko copy bhejta hai (Collision!). Switch ek smart receptionist hai jo register (MAC Table) mein likh leta hai "Port 2 par Laptop AA:BB baitha hai"!',
    memoryHook: 'Switch Learns SRC MAC -> Forwards/Floods DST MAC | 1 Switch Port = 1 Collision Domain!',
    anchorKeywords: ['ethernet ii', 'mac address', 'switch', 'collision', 'broadcast domain', 'frame'],
  },
  {
    id: 'net-vlan-stp-lacp',
    trackId: 'networking',
    title: 'Visual Drawing: 802.1Q VLAN Trunking, STP Loop Block & LACP Bundle',
    subtitle: 'Access vs Trunk Tagged Frames | Spanning Tree blocking L2 loops | Port Bundling',
    analogy:
      'VLANs ek building ke alag locked floors hain. Trunk wire par har frame ke gale mein 4-byte VLAN Tag ID latak jaata hai. STP extra loop wire ko block karke Broadcast Storm rokta hai!',
    memoryHook: 'Access = 1 VLAN Untagged | Trunk = Multi-VLAN 802.1Q Tag | STP prevents L2 Broadcast Storms!',
    anchorKeywords: ['vlan', 'trunk', '802.1q', 'spanning tree', 'lacp', 'etherchannel', 'aggregation'],
  },
  {
    id: 'net-lan-wan-mac',
    trackId: 'networking',
    title: 'Visual Drawing: LAN vs Router NAT vs WAN (MAC Hop vs IP End-to-End)',
    subtitle: 'Train Ticket = Destination IP (stays) • Station Engine = L2 MAC (changes each hop)',
    analogy:
      'Delhi se Mumbai jaate time Train Ticket (Src/Dst IP) same rehti hai, par har station par engine/cab (L2 MAC) badalta hai.',
    memoryHook: 'Same Subnet -> ARP Direct L2 | Different Subnet -> Send to Default Gateway Router!',
    anchorKeywords: ['gateway', 'nat', 'hop', 'routing', 'longest prefix', 'static route', 'ospf', 'bgp'],
  },
  {
    id: 'net-subnet-pizza',
    trackId: 'networking',
    title: 'Visual Drawing: IPv4 Subnetting & CIDR Block Slicing',
    subtitle: 'Splitting /24 -> /25 -> /26 into Network ID + Usable Hosts + Broadcast',
    analogy:
      'Ek /24 Pizza = 256 slices. Beech se kaato -> do /25 halves (128 each). Char hisse -> /26 quarters (64 each). First IP = Network Name, Last = Broadcast Megaphone!',
    memoryHook: 'Host bits h = 32 - CIDR | Block = 2^h | Usable = 2^h - 2 | VLSM = Largest Demand First!',
    anchorKeywords: ['subnet', 'cidr', 'mask', 'ipv4', 'network, broadcast'],
  },
  {
    id: 'net-ipv6-eui64',
    trackId: 'networking',
    title: 'Visual Drawing: IPv6 Structure, :: Compression & EUI-64',
    subtitle: '128-bit Hex (8 groups) | Global Prefix + Subnet + Interface ID | SLAAC & NDP',
    analogy:
      'IPv6 itna bada hai ki har insaan ko billions of IPs mil sakte hain (no NAT needed!). `::` sirf ek baar longest continuous zeros ko collapse karta hai.',
    memoryHook: 'fe80:: = Link-Local | ff02::1 = All Nodes Multicast | NDP replaces ARP in IPv6!',
    anchorKeywords: ['ipv6', 'eui-64', 'slaac', 'ndp', 'neighbor discovery'],
  },
  {
    id: 'net-arp-spoof',
    trackId: 'networking',
    title: 'Visual Drawing: ARP Broadcast Resolution & ARP Spoofing MitM',
    subtitle: 'Shout "Who has .1?" (FF:FF:FF:FF:FF:FF) vs Attacker Gratuitous Reply Poisoning',
    analogy:
      'Classroom mein teacher poochhe "Roll 10 kaun?" (Broadcast). Asli student se pehle attacker bole "Main hoon Roll 10" = ARP Spoofing!',
    memoryHook: 'ARP = Known IP -> Unknown MAC (L2 LAN only) | Defence = DHCP Snooping + DAI!',
    anchorKeywords: ['arp', 'icmp', 'spoof'],
  },
  {
    id: 'net-mtu-frag',
    trackId: 'networking',
    title: 'Visual Drawing: MTU (1500B), MSS (1460B) & 8-Byte IPv4 Fragmentation',
    subtitle: 'Why Router splits large IP packets & how Offset = StartByte / 8 works',
    analogy:
      'Tunnel ki height 1500cm (MTU) hai aur truck 3000cm lamba aaya — to router uske chhote dabbe (fragments, multiples of 8 bytes) bana kar MF=1/0 flag lagata hai.',
    memoryHook: 'MSS = MTU - 40 (20B IP + 20B TCP) | IPv6 routers NEVER fragment (PMTUD handles it)!',
    anchorKeywords: ['mtu', 'mss', 'fragment', 'pmtud'],
  },
  {
    id: 'net-tcp-handshake',
    trackId: 'networking',
    title: 'Visual Drawing: TCP 3-Way Handshake, Windowing & Nmap SYN Scan',
    subtitle: 'SYN -> SYN+ACK -> ACK vs Half-Open RST Scan | Flow & Congestion Control',
    analogy:
      'TCP = Phone Call ("Sunai de raha?" -> "Haan, meri aawaz aayi?" -> "Pakka!"). SYN Scan mein "Haan sun liya" sunte hi phone kaat (RST) dete hain!',
    memoryHook: '5-Tuple = Proto + SrcIP:Port + DstIP:Port | TIME_WAIT = 2*MSL | Window Scaling RFC 7323!',
    anchorKeywords: ['three-way', 'handshake', 'state machine', 'flow control', 'congestion', '5-tuple', 'port scanning'],
  },
  {
    id: 'net-udp-vs-tcp',
    trackId: 'networking',
    title: 'Visual Drawing: UDP 8-Byte Fast Datagram vs TCP 20-Byte Reliable Stream',
    subtitle: 'Why DNS, DHCP, VoIP & Gaming choose connectionless UDP speed',
    analogy:
      'TCP ek Registered Speed-Post hai (signature + receipt zaroori). UDP ek Postcard hai — seedhe phenko, no handshake overhead, live voice/DNS fast rehta hai!',
    memoryHook: 'UDP Header = Only 8 Bytes (SrcPort, DstPort, Len, Checksum) | Used by DNS/53, DHCP/67, NTP/123!',
    anchorKeywords: ['udp', 'datagram'],
  },
  {
    id: 'net-dns-chain',
    trackId: 'networking',
    title: 'Visual Drawing: DNS Recursive Chain & Security Threats (DGA / Tunneling)',
    subtitle: 'Browser Cache -> Resolver (8.8.8.8) -> Root (.) -> .com TLD -> Authoritative NS',
    analogy:
      'Receptionist (Resolver) pehle Directory Head (.) se poochhta hai, phir .com Floor se, phir Office Desk (Authoritative NS) se exact IP laata hai.',
    memoryHook: 'A=IPv4, AAAA=IPv6, MX=Mail, TXT=SPF/DKIM | NXDOMAIN burst = DGA Malware Alert!',
    anchorKeywords: ['dns', 'recursive', 'authoritative', 'zone transfer'],
  },
  {
    id: 'net-dhcp-dora',
    trackId: 'networking',
    title: 'Visual Drawing: DHCP 4-Step DORA Lease & Rogue Server Defence',
    subtitle: 'Discover (0.0.0.0->255.255.255.255) -> Offer -> Request -> ACK | APIPA 169.254',
    analogy:
      'Hotel check-in: Guest chillata hai "Koi khali room?" (Discover) -> Reception offer (Offer) -> "Book kardo" (Request) -> Keycard mil gaya! (ACK).',
    memoryHook: 'DORA = UDP 67 Server / 68 Client | Rogue DHCP Defence = Switch DHCP Snooping (Trust uplink only)!',
    anchorKeywords: ['dhcp', 'dora', 'lease', 'ntp', 'time synchronization'],
  },
  {
    id: 'net-http-tls',
    trackId: 'networking',
    title: 'Visual Drawing: HTTP/HTTPS & TLS 1.3 Certificate Trust Tunnel',
    subtitle: 'CA Public Key Verify -> ECDHE Key Exchange -> Fast AES-GCM Encrypted Data',
    analogy:
      'Pehle CA stamp se website ki pehchaan verify hoti hai (Asymmetric), phir dono milke fast secret AES chabi share karte hain taaki saara traffic safe rahe.',
    memoryHook: 'HTTP/80 Cleartext | HTTPS/443 TLS | Asymmetric = Identity & Handshake | AES = Fast Data!',
    anchorKeywords: ['http', 'https', 'tls', 'certificate', 'encryption'],
  },
  {
    id: 'net-email-ssh-smb',
    trackId: 'networking',
    title: 'Visual Drawing: Email Spoof Defence (SPF/DKIM/DMARC) & SSH/SMB Protocols',
    subtitle: 'Why SMTP port 25 needs SPF/DKIM/DMARC + SSH Port 22 Keys vs SMB Port 445',
    analogy:
      'Email bina SPF/DKIM ke khule lifafe jaisa hai — koi bhi fake "From: ceo@company.com" likh ke bhej de! SPF IP check karta hai, DKIM digital sign!',
    memoryHook: 'SSH=TCP 22 (Encrypted) | Telnet=23 (Cleartext!) | SMB=445 | RDP=3389 | LDAP=389/636',
    anchorKeywords: ['smtp', 'spf', 'dkim', 'dmarc', 'ssh', 'telnet', 'rdp', 'smb', 'ftp'],
  },
  {
    id: 'net-wifi-wpa3',
    trackId: 'networking',
    title: 'Visual Drawing: Wi-Fi Channels (2.4/5 GHz) & WPA2/WPA3 4-Way Handshake',
    subtitle: 'Non-overlapping Channels 1/6/11 | Half-Duplex Airtime | SAE (WPA3) & 802.1X RADIUS',
    analogy:
      '2.4 GHz sirf 3 non-overlapping sadkein hain (1, 6, 11). WPA2 mein 4-Way Handshake offline crack ho sakta hai agar weak password ho; WPA3 SAE Dragonfly isse rokta hai!',
    memoryHook: '2.4 GHz Non-overlap = 1, 6, 11 | WEP = Broken! | Enterprise Wi-Fi = 802.1X + RADIUS AAA!',
    anchorKeywords: ['wi-fi', 'wireless', 'wpa', 'channel', '802.11', '802.1x', 'radius'],
  },
  {
    id: 'net-proxy-lb-ids',
    trackId: 'networking',
    title: 'Visual Drawing: Forward/Reverse Proxy, Load Balancer & IDS vs IPS',
    subtitle: 'Who protects Clients vs Servers + Passive Alert Sensor (IDS) vs Inline Blocker (IPS)',
    analogy:
      'Forward Proxy user ki taraf se bahar jaata hai; Reverse Proxy/LB servers ke aage khada traffic baant-ta hai. IDS CCTV alarm bajata hai; IPS Guard attacker ko gate par hi rok deta hai!',
    memoryHook: 'IDS = Out-of-Band Passive Sensor (Alert only) | IPS = Inline Active Prevention (Blocks live!)',
    anchorKeywords: ['proxy', 'load balanc', 'ids', 'ips', 'intrusion'],
  },
  {
    id: 'net-firewall-dmz-vpn',
    trackId: 'networking',
    title: 'Visual Drawing: ACL Rule Order, Stateful DMZ Architecture & IPsec VPN',
    subtitle: 'Top-Down First-Match + Implicit Deny | WAN -> DMZ -> Internal LAN | ESP Tunneling',
    analogy:
      'DMZ ek waiting lobby hai: bahar ke log sirf lobby ke Web Server tak aa sakte hain, andar ke Private Office (LAN DB) mein ghusna block rehta hai!',
    memoryHook: 'Specific DENY TOP par | Stateful Conntrack allows ESTABLISHED returns | IPsec IKEv2 UDP 500/4500',
    anchorKeywords: ['firewall', 'dmz', 'acl', 'stateful', 'vpn', 'ipsec', 'zero-trust', 'nac', 'nat', 'pat', 'campus', 'leaf-spine'],
  },

  // ================= LINUX, KALI & BASH (8 Distinct Drawings) =================
  {
    id: 'linux-boot-chain',
    trackId: 'linux',
    title: 'Visual Drawing: Linux Boot Pipeline (UEFI -> GRUB2 -> Kernel -> systemd)',
    subtitle: 'Step-by-step power-on chain and where attackers hook persistence',
    analogy:
      'Power ON -> BIOS/UEFI hardware test karta hai -> GRUB2 OS menu dikhata hai -> Linux Kernel RAM mein load hota hai -> PID 1 systemd saari services start karta hai!',
    memoryHook: 'UEFI -> /boot/grub -> vmlinuz Kernel + initramfs -> PID 1 systemd (/etc/systemd/system)!',
    anchorKeywords: ['boot', 'uefi', 'bios', 'grub', 'initramfs'],
  },
  {
    id: 'linux-fhs-house',
    trackId: 'linux',
    title: 'Visual Drawing: Linux / Tree House Map & Inodes (/etc, /var/log, /proc, /tmp)',
    subtitle: 'Har directory ek specific room hai + Filename -> Inode Number -> Disk Data Blocks',
    analogy:
      'Linux "/" ek bungalow hai: /etc = Settings Room, /var/log = CCTV Recording Room, /tmp = Public Noticeboard (1777), /proc = Live Kernel X-Ray. File name sirf Inode ka label hai!',
    memoryHook: 'IR First Checks: /var/log/auth.log & /proc/<PID>/exe | Hard Link = Same Inode | Soft Link = Path Pointer!',
    anchorKeywords: ['fhs', 'inode', 'hierarchy', '/etc', '/proc', 'directory', 'hard link', 'soft link', 'navigation', 'filesystem'],
  },
  {
    id: 'linux-pipes-streams',
    trackId: 'linux',
    title: 'Visual Drawing: Standard Streams (0 STDIN, 1 STDOUT, 2 STDERR) & Pipes',
    subtitle: 'How Linux pipelines chain commands cleanly: grep | awk | sort | uniq -c',
    analogy:
      'Har command mein 3 pipes hain: 0=Kaan (Input), 1=Muh (Output), 2=Siren (Error). Pipe "|" left ke Muh ko right ke Kaan se jodta hai; "2>&1" Error ko Output mein merge karta hai!',
    memoryHook: '0=STDIN (<) | 1=STDOUT (>, >>) | 2=STDERR (2>) | > out.txt 2>&1 (Left-to-Right!)',
    anchorKeywords: ['stream', 'pipe', 'redirect', 'stdin', 'stdout', 'stderr', 'grep', 'awk', 'sed'],
  },
  {
    id: 'linux-perms-421',
    trackId: 'linux',
    title: 'Visual Drawing: Linux chmod 4-2-1, Kernel Gatekeeper & SUID/Sticky Bits',
    subtitle: 'Why Kernel STOPS at Owner check even if Group/Other have rwx + POSIX ACL #effective',
    analogy:
      '4=Read, 2=Write, 1=Execute. Kernel 4 gates check karta hai: Root? -> Owner? -> Group? -> Other? Agar Owner match hua aur bit OFF hai, to wahin DENY!',
    memoryHook: 'SUID (4xxx)=Run as Owner | SGID (2xxx)=Inherit Group | Sticky /tmp (1777)=Delete Own Files Only!',
    anchorKeywords: ['permission', 'chmod', 'umask', 'acl', 'suid', 'sgid', 'sticky', 'ownership'],
  },
  {
    id: 'linux-auth-shadow',
    trackId: 'linux',
    title: 'Visual Drawing: /etc/passwd vs /etc/shadow & PAM Authentication Flow',
    subtitle: 'Why password hashes moved out of world-readable passwd + /etc/sudoers privileges',
    analogy:
      '/etc/passwd ek public Employee ID Card list hai (sab padh sakte hain), jabki /etc/shadow bank locker hai jisme asli password hashes sirf root ke liye rakhe hote hain.',
    memoryHook: '$6$=SHA-512, $y$=yescrypt | sudoers = Run specific commands safely without sharing root password!',
    anchorKeywords: ['passwd', 'shadow', 'pam', 'sudo', 'login history', 'users, groups'],
  },
  {
    id: 'linux-proc-signals',
    trackId: 'linux',
    title: 'Visual Drawing: Process Tree (fork/exec), Zombie State & Signals (-15 vs -9)',
    subtitle: 'PID 1 systemd -> Parent/Child PPIDs -> Why kill -15 saves cleanly & kill -9 forces exit',
    analogy:
      'PID 1 (systemd) sabka Dada hai. Naya program chalane ke liye parent apni copy (fork) bana ke naya code load (exec) karta hai. Zombie process pehle hi mar chuka hai!',
    memoryHook: 'SIGTERM (-15) = Polite Save & Exit | SIGKILL (-9) = Instant Kernel Kill | ss -tulnp = Ports+PIDs!',
    anchorKeywords: ['process', 'signal', 'fork', 'systemd', 'daemon', 'zombie', 'cron', 'timer'],
  },
  {
    id: 'linux-logging-auditd',
    trackId: 'linux',
    title: 'Visual Drawing: Linux Logging (/var/log, journald) & auditd auid Tracking',
    subtitle: 'How auditd catches real attacker auid=1002 even after sudo turns uid=0',
    analogy:
      'Chor mask pehen ke root (uid=0) ban gaya, par auditd uske haath par permanent Passport Stamp (auid=1002) rakh deta hai jo sudo ke baad bhi nahi badalta!',
    memoryHook: 'auth.log / journalctl -u ssh | auditd: auid=Real Login User | ausearch -k <rule_key>!',
    anchorKeywords: ['logging', 'rsyslog', 'journald', 'auditd', 'auid', 'breach triage', 'hardening', 'ssh', 'nmap'],
  },
  {
    id: 'bash-scripting-flow',
    trackId: 'linux',
    title: 'Visual Drawing: Defensive Bash Scripting Pipeline & Error Trap',
    subtitle: '#!/usr/bin/env bash + set -euo pipefail + "$var" quoting + Exit Code $?',
    analogy:
      'Safety belt (`set -euo pipefail`) bina lagaye script chalana khatarnak hai — agar ek variable khali raha aur `rm -rf $DIR/` chala to poora root ud sakta hai!',
    memoryHook: '$1..$9=Args | $#=Count | $@=All Args | $?=Last Exit Code (0=OK) | Double-quote "$var" ALWAYS!',
    anchorKeywords: ['variable', 'quoting', 'exit code', 'condition', 'loop', 'bash', 'regex', 'getopts'],
  },

  // ================= WINDOWS & ACTIVE DIRECTORY (6 Distinct Drawings) =================
  {
    id: 'win-boot-arch',
    trackId: 'windows',
    title: 'Visual Drawing: Windows Boot Chain & Core Process Hierarchy',
    subtitle: 'UEFI -> winload -> ntoskrnl -> smss -> services.exe -> svchost / wininit -> lsass',
    analogy:
      'Main Switch (UEFI) -> Watchman (winload) -> Manager (ntoskrnl) -> Security Guard (lsass.exe, parent HAMESHA wininit.exe) & Office Services (services.exe -> svchost).',
    memoryHook: 'svchost parent != services.exe OR 2+ lsass.exe = High-Confidence Malware Alert!',
    anchorKeywords: ['boot', 'architecture', 'process', 'svchost', 'lsass', 'kernel', 'ntoskrnl', 'storage', 'ntfs'],
  },
  {
    id: 'win-uac-token',
    trackId: 'windows',
    title: 'Visual Drawing: UAC Split Token, Integrity Ladder & NTFS ACL Order',
    subtitle: 'Low -> Medium (Filtered Admin) -> High (Elevated) -> SYSTEM | Explicit Deny Wins!',
    analogy:
      'Bank Manager normal desk par Medium badge pehenta hai taaki browser virus vault na khole; admin kaam ke liye UAC prompt pass karke High token uthana padta hai.',
    memoryHook: 'NTFS Order: Explicit DENY > Explicit ALLOW > Inherited ALLOW (Deny ALWAYS wins!)',
    anchorKeywords: ['uac', 'token', 'integrity', 'acl', 'icacls', 'permission', 'privilege'],
  },
  {
    id: 'win-registry-cabinet',
    trackId: 'windows',
    title: 'Visual Drawing: Windows Registry 5-Hive Cabinet & Offline Forensics',
    subtitle: 'SYSTEM, SAM, SECURITY, SOFTWARE & User NTUSER.DAT (ControlSet001/002)',
    analogy:
      'Registry 5-drawer Almirah hai (C:\\Windows\\System32\\config\\). User settings (HKCU) C:\\Users\\<user>\\NTUSER.DAT mein hoti hain.',
    memoryHook: 'Offline Forensics: CurrentControlSet nahi hota -> pehle Select\\Current check karo!',
    anchorKeywords: ['registry', 'hive', 'ntuser', 'controlset', 'run key', 'persistence'],
  },
  {
    id: 'win-soc-events',
    trackId: 'windows',
    title: 'Visual Drawing: Windows Event Log & Sysmon Attack Detection Chain',
    subtitle: '4625 Brute -> 4688/Sysmon 1 Process -> Sysmon 3 Network -> 1102 Log Tamper Alert',
    analogy:
      'Gate par galat PIN (4625) -> Suspicious script chala (4688/Sysmon 1) -> Bahar C2 network hit (Sysmon 3) -> Chor ne CCTV log delete kiya (1102)!',
    memoryHook: '4624/4625 = Logon | 4688+Sys1 = Process | 7045 = New Service | 1102 = Security Log Cleared!',
    anchorKeywords: ['event', 'sysmon', 'audit', '1102', '4688', '4625', 'soc', 'defender', 'triage', 'dfir'],
  },
  {
    id: 'win-ad-kerberos',
    trackId: 'windows',
    title: 'Visual Drawing: Active Directory Tree & Kerberos Ticket Flow (Port 88)',
    subtitle: 'Forest -> Domain -> OU -> GPO (LSDOU) + AS-REQ (TGT) -> TGS-REQ (Service Ticket)',
    analogy:
      'Theme Park Gate par Wristband (TGT) lo -> ab har jhoole par password nahi, bas Wristband dikha ke Ride Ticket (TGS) lo!',
    memoryHook: 'Kerberos Port 88 | Skew >5 min = Fail | GPO Order: Local -> Site -> Domain -> OU (Enforced overrides!)',
    anchorKeywords: ['active directory', 'kerberos', 'gpo', 'domain', 'tgt', 'tgs', 'forest', 'authentication'],
  },
  {
    id: 'win-ps-pipeline',
    trackId: 'windows',
    title: 'Visual Drawing: PowerShell Live .NET Object Pipeline & Try/Catch Error Trap',
    subtitle: 'Objects (.Name, .CPU, .Id) across "|" + Mandatory -ErrorAction Stop',
    analogy:
      'CMD text split karta hai; PowerShell seedhe Excel row jaisa live Object pass karta hai! Aur try/catch tabhi pakdega jab cmdlet ko -ErrorAction Stop doge.',
    memoryHook: 'Verb-Noun | Where-Object | Select-Object | ALWAYS -ErrorAction Stop inside try { } catch { }!',
    anchorKeywords: ['pipeline', 'powershell', 'object', 'where-object', 'error', 'scripting', 'cmdlet'],
  },

  // ================= PYTHON, C & EXCEL (6 Distinct Drawings) =================
  {
    id: 'py-memory-structs',
    trackId: 'python',
    title: 'Visual Drawing: Python Collections (List, Dict O(1), Set) & deque Window',
    subtitle: 'Label-to-Object binding + Safe d.get(k,0) + Sliding Brute-Force Detector',
    analogy:
      'List train ke dibbe hain ([0],[1]); Dict phonebook hai (instant .get() lookup); deque ek sliding khidki hai jo 60s se purane failed attempts left se drop karti hai.',
    memoryHook: 'List [] Mutable | Tuple () Immutable | Set {} Unique Fast O(1) | Never crash: use d.get(k, 0)!',
    anchorKeywords: ['list', 'dict', 'set', 'tuple', 'collection', 'deque', 'sliding window', 'brute'],
  },
  {
    id: 'py-crypto-hash',
    trackId: 'python',
    title: 'Visual Drawing: Python SHA-256 Chunked FIM vs Keyed HMAC Seal',
    subtitle: '64KB File Streaming (Zero OOM) + Timing-Safe hmac.compare_digest()',
    analogy:
      'SHA-256 ek blender hai (1 character badla = poora hash change). HMAC bottle par Secret Wax Seal lagata hai taaki attacker hash forge na kar sake!',
    memoryHook: 'Hash = Integrity | HMAC = Integrity + Secret Key | Verify strictly via hmac.compare_digest()!',
    anchorKeywords: ['hash', 'sha', 'hmac', 'crypt', 'fernet', 'fim', 'socket', 'scapy'],
  },
  {
    id: 'c-ram-pointers',
    trackId: 'c-lang',
    title: 'Visual Drawing: C RAM Apartment & Pointers (*p, **q, malloc/free)',
    subtitle: 'Stack ↓ vs Heap ↑ vs Data vs Code + Pointer Arithmetic (p+1 = +4B) & UAF',
    analogy:
      'RAM 4-manzil building hai: Code, Data, Heap ↑ (malloc), Stack ↓ (functions). Pointer *p ghar nahi, ghar ka GPS Address (0x7ff0) store karta hai!',
    memoryHook: '& = Address | * = Value | p+1 skips sizeof(*p) bytes | Golden Rule: free(p); p = NULL;!',
    anchorKeywords: ['pointer', 'malloc', 'free', 'heap', 'dynamic memory', '*p'],
  },
  {
    id: 'c-dsa-visuals',
    trackId: 'c-lang',
    title: 'Visual Drawing: C Data Structures (Stack LIFO, Linked List, Sorted BST)',
    subtitle: 'Plates Pile, [Val|Next]->NULL Dynamic Nodes & Left < Root < Right Binary Tree',
    analogy:
      'Stack = Plates (LIFO). Linked List = Treasure chits (har node agla address ->next rakhta hai). BST = Family tree jahan Inorder traversal hamesha Sorted list deta hai!',
    memoryHook: 'Stack = LIFO | Queue = FIFO | BST Inorder (Left -> Root -> Right) = ALWAYS Sorted!',
    anchorKeywords: ['data structure', 'stack', 'linked list', 'bst', 'tree', 'merge sort', 'quick sort', 'algorithm'],
  },
  {
    id: 'excel-grid-formulas',
    trackId: 'excel',
    title: 'Visual Drawing: Excel Coordinates ($A$1 Lock Pin), XLOOKUP & PivotTable',
    subtitle: 'Relative A2 vs Pinned $B$1 (F4) + Two-Way Lookup + Auto-Expanding Ctrl+T Table',
    analogy:
      '$ ek Khooti (Anchor Pin) hai: drag karte waqt A2->A3 badalta hai, par $B$1 wahin lock rehta hai! PivotTable hazaaron messy rows ko 3 click mein clean Summary banata hai.',
    memoryHook: 'Formula starts with = | F4 locks $A$1 | Ctrl+T = Table | Alt+= = Instant AutoSum!',
    anchorKeywords: ['formula', 'lookup', 'xlookup', 'vlookup', '$a$1', 'pivot', 'reference', 'dashboard', 'slicer'],
  },
  // ================= ENGLISH MASTERY (4 Visual Drawings) =================
  {
    id: 'eng-sentence-boxes',
    trackId: 'english',
    title: 'Visual Drawing: 3-Step English Box (Who + Action + What)',
    subtitle: 'Hindi ke Action ko end se uthakar beech mein lao — 80% English sorted!',
    analogy:
      'Hindi: "Main (Who) roz chai (What) peeta hoon (Action)." English mein sirf beech wala dibba aage lao: "I (Who) drink (Action) tea every day (What)." Bas ek rule: akela He/She ho to Action mein s lagao!',
    memoryHook: '[ 1. WHO ] + [ 2. ACTION ] + [ 3. WHAT ] + [ WHERE / WHEN ]',
    anchorKeywords: ['dibba', 'who + action', '3-step formula', 'bada kaise'],
  },
  {
    id: 'eng-time-wheel',
    trackId: 'english',
    title: 'Visual Drawing: Kal-Aaj-Kal Time Hack & DID Plain Rule',
    subtitle: 'Yesterday (-ed / did + plain) | Today (plain / -s) | Tomorrow (will + plain)',
    analogy:
      'DID ek guard hai jo pehle se "Yesterday" ka board pakde khada hai — isliye DID ya DIDN\'T ke baad kabhi second form (saw/went) mat lagao, hamesha plain word (see/go) bolo!',
    memoryHook: 'Yesterday: I saw / I didn\'t SEE | Today: I see | Tomorrow: I will SEE!',
    anchorKeywords: ['beete kal', 'irregular', 'did', 'will', 'teeno time'],
  },
  {
    id: 'eng-preposition-pyramid',
    trackId: 'english',
    title: 'Visual Drawing: IN -> ON -> AT Preposition Pyramid & For/Since',
    subtitle: 'IN (Months/Years/Files) -> ON (Days/Dates/Ports) -> AT (Exact Clock Time)',
    analogy:
      'Pyramid upar se neeche chhota hota hai: IN sabse bada (2026, folder ke andar), ON beech mein (Monday, port 443), AT sabse chhota exact point (at 10:30 AM, at night)!',
    memoryHook: 'AT = 10:30 AM | ON = Monday / Port 443 | IN = May / 2026 / File | FOR = Count | SINCE = Start Point',
    anchorKeywords: ['pyramid', 'for vs since', 'direction', 'preposition'],
  },
  {
    id: 'eng-intro-bridge',
    trackId: 'english',
    title: 'Visual Drawing: 60-Second Self-Intro & Polite Answer Bridge',
    subtitle: '1. Naam & Jagah -> 2. Kaam / Skills -> 3. Future Goal (Clean & Confident)',
    analogy:
      'Interview intro ek 3-dabbe wali train hai: Dabba 1 (Naam + Kahan se ho), Dabba 2 (Abhi kya padh rahe ho ya kya kaam karte ho), Dabba 3 (Aage kya banana hai / goal). Family story bina maange mat bharo!',
    memoryHook: 'Never say "Myself" -> Say "My name is..." | Answer = Short Point -> Example -> Calm Smile!',
    anchorKeywords: ['intro formula', 'ready script', 'speak like a pro', '3-part'],
  },
];

export interface DiagramMatchItem {
  topic: VisualDiagramTopic;
  anchorKeywords: string[];
}

/**
 * Maps each chapter to ONLY the specific drawings relevant to its exact subtopics (1 to 3 max per chapter).
 * Never dumps OSI onto Ch 1 or Ch 2, and returns [] for pure checklists/study-plans/revisions.
 */
export function matchDiagramsForChapter(ch: BookChapter): DiagramMatchItem[] {
  const byId = (id: string): DiagramMatchItem | null => {
    const t = VISUAL_DIAGRAMS.find((d) => d.id === id);
    return t ? { topic: t, anchorKeywords: t.anchorKeywords } : null;
  };
  const pick = (...ids: string[]) =>
    ids.map(byId).filter((x): x is DiagramMatchItem => x !== null);

  const txt = `${ch.code} ${ch.title} ${ch.markdown.slice(0, 2500)}`.toLowerCase();
  const titleTxt = `${ch.code} ${ch.title}`.toLowerCase();

  if (
    /study plan|checklist|practice question|answer key|quick revision|copy notes|troubleshoot|cheat sheet|experiment-wise/i.test(
      titleTxt
    )
  ) {
    return [];
  }

  if (ch.trackId === 'networking') {
    const num = Number(ch.code.replace(/\D/g, '')) || 0;
    if (num === 1) return pick('net-topologies-planes');
    if (num === 2) return pick('net-datacomm-duplex');
    if (num === 3) return pick('net-osi-encap');
    if (num === 4 || num === 5) return pick('net-cables-signals');
    if (num === 6 || num === 7) return pick('net-ethernet-switch');
    if (num === 8 || num === 9) return pick('net-vlan-stp-lacp');
    if (num === 10) return pick('net-subnet-pizza');
    if (num === 11) return pick('net-ipv6-eui64');
    if (num === 12) return pick('net-arp-spoof');
    if (num === 13) return pick('net-mtu-frag');
    if (num === 14 || num === 15 || num === 16) return pick('net-tcp-handshake');
    if (num === 17) return pick('net-udp-vs-tcp');
    if (num >= 18 && num <= 21) return pick('net-lan-wan-mac');
    if (num === 22) return pick('net-dns-chain');
    if (num === 23 || num === 24) return pick('net-dhcp-dora');
    if (num === 25) return pick('net-http-tls');
    if (num === 26 || num === 27 || num === 28) return pick('net-email-ssh-smb');
    if (num >= 29 && num <= 31) return pick('net-wifi-wpa3');
    if (num === 33 || num === 34) return pick('net-ethernet-switch', 'net-topologies-planes');
    if (num === 35 || num === 43 || num === 44) return pick('net-firewall-dmz-vpn');
    if (num === 36 || num === 37) return pick('net-proxy-lb-ids');
    if (num >= 38 && num <= 42) return pick('net-lan-wan-mac', 'net-firewall-dmz-vpn');
    if (num === 45 || num === 46) return pick('net-firewall-dmz-vpn', 'net-vlan-stp-lacp');
    if (num === 47 || num === 48 || num === 80 || num === 81) return pick('net-http-tls', 'net-proxy-lb-ids');
    if (num === 49) return pick('net-proxy-lb-ids');
    if (num === 50 || num === 51 || num === 52) return pick('net-lan-wan-mac', 'net-firewall-dmz-vpn');
    if (num === 53 || num === 54 || num === 55) return pick('net-firewall-dmz-vpn', 'net-vlan-stp-lacp');
    if (num === 56) return pick('linux-pipes-streams', 'linux-logging-auditd');
    if (num === 57) return pick('win-soc-events', 'win-ps-pipeline');
    if (num === 58 || num === 64 || num === 67 || num === 69) return pick('net-firewall-dmz-vpn', 'net-proxy-lb-ids');
    if (num === 59 || num === 60 || num === 62) return pick('net-tcp-handshake', 'net-mtu-frag');
    if (num === 61 || num === 70 || num === 72 || num === 73 || num === 78 || num === 79)
      return pick('net-proxy-lb-ids', 'net-tcp-handshake');
    if (num === 65) return pick('net-arp-spoof', 'net-dhcp-dora');
    if (num === 66 || num === 71) return pick('net-dns-chain');
    if (num === 68) return pick('net-email-ssh-smb', 'net-firewall-dmz-vpn');
    if (num === 74 || num === 75 || num === 76 || num === 77) return pick('net-proxy-lb-ids', 'linux-logging-auditd');
    if (num === 82) return pick('net-http-tls', 'net-ipv6-eui64');
    return [];
  }

  if (ch.trackId === 'linux') {
    if (ch.code === 'Ch 3') return pick('linux-boot-chain');
    if (ch.code === 'Q1' || ch.code === 'Ch 5' || ch.code === 'Ch 6') return pick('linux-fhs-house');
    if (ch.code === 'Q6' || ch.code === 'Ch 4' || ch.code === 'Ch 8' || ch.code === 'B11')
      return pick('linux-pipes-streams', 'bash-scripting-flow');
    if (ch.code === 'Ch 9' || ch.code === 'Ch 10') return pick('linux-perms-421');
    if (ch.code === 'Ch 11') return pick('linux-auth-shadow');
    if (ch.code === 'Ch 12' || ch.code === 'Ch 13') return pick('linux-proc-signals');
    if (ch.code === 'Ch 14' || ch.code === 'Ch 15' || ch.code === 'Ch 16' || ch.code === 'Ch 18' || ch.code === 'Ch 19')
      return pick('linux-logging-auditd');
    if (ch.volumeId === 'part5' && (txt.includes('pipe') || txt.includes('variable') || txt.includes('exit code')))
      return pick('bash-scripting-flow');
    return [];
  }

  if (ch.trackId === 'windows') {
    if (ch.code === 'Ch 1' || ch.code === 'Ch 2' || ch.code === 'Ch 3' || ch.code === 'Ch 10')
      return pick('win-boot-arch');
    if (ch.code === 'Ch 7') return pick('win-uac-token');
    if (ch.code === 'Ch 8' || ch.code === 'Ch 9' || ch.code === 'Ch 15')
      return pick('win-ad-kerberos');
    if (ch.code === 'Ch 11') return pick('win-registry-cabinet');
    if (ch.code === 'Ch 12' || ch.code === 'Ch 13' || ch.code === 'Ch 16' || ch.code === 'Ch 17' || ch.code === 'Ch 18')
      return pick('win-soc-events');
    if (ch.code === 'Ch 6' || ch.code === 'Q9' || ch.code === 'W0' || ch.code === 'W1' || ch.code === 'W8')
      return pick('win-ps-pipeline');
    return [];
  }

  if (ch.trackId === 'python') {
    if (ch.code === 'Ch 7' || ch.code === 'A3') return pick('py-memory-structs');
    if (ch.code === 'A2' || ch.code === 'A6' || ch.code === 'A9' || ch.code === 'A11')
      return pick('py-crypto-hash');
    return [];
  }

  if (ch.trackId === 'c-lang') {
    if (ch.code === 'Phase 7' || ch.code === 'Phase 8') return pick('c-ram-pointers');
    if (ch.code === 'Phase 12' || ch.code === 'Phase 13') return pick('c-dsa-visuals');
    return [];
  }

  if (ch.trackId === 'excel') {
    if (ch.code === 'Ch 4' || ch.code === 'Ch 8' || ch.code === 'Ch 10') return pick('excel-grid-formulas');
    return [];
  }

  if (ch.trackId === 'english') {
    if (ch.code === 'Eng 2') return pick('eng-sentence-boxes');
    if (ch.code === 'Eng 11') return pick('eng-preposition-pyramid');
    if (ch.code === 'Eng 14' || ch.code === 'Eng 15' || ch.code === 'Eng 16') return pick('eng-time-wheel');
    if (ch.code === 'Eng 38') return pick('eng-intro-bridge');
    return [];
  }

  return [];
}
