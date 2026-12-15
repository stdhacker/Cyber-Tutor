import type { InterviewQA, QuizQuestion, RawBookChapter, WorkbenchId } from '../types/studio';

interface TopicQuestionsPack {
  mcqs: QuizQuestion[];
  interviews: InterviewQA[];
}

const NET_FOUNDATIONS_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'nf-1',
      question: 'When a packet crosses 3 routers from your laptop to a web server, which header changes at EVERY router hop?',
      options: ['L3 Source & Destination IP', 'L2 Source & Destination MAC', 'L4 TCP Port Numbers', 'L7 HTTP Host Header'],
      correctIndex: 1,
      explanation: 'L2 MAC addresses only work inside a single LAN segment. Each router strips the old Ethernet frame and builds a new L2 frame with the next hop MAC.',
      bookRef: 'Real-World Routing',
    },
    {
      id: 'nf-2',
      question: 'At 9 AM in the office, `ping 8.8.8.8` succeeds, but `ping google.com` fails in every browser. What failed?',
      options: ['Default Gateway is unplugged', 'NIC driver crashed', 'DNS resolution is down or blocked', 'ARP table is empty'],
      correctIndex: 2,
      explanation: 'Because raw IP reachability (8.8.8.8) works, L1–L3 and Gateway are healthy. Only domain-to-IP translation (DNS Port 53) is failing.',
      bookRef: 'Troubleshooting',
    },
    {
      id: 'nf-3',
      question: 'Running `arp -a` on a victim PC shows BOTH `192.168.1.1` (Gateway) and `192.168.1.44` resolve to the EXACT same MAC address. What attack is occurring?',
      options: ['DNS Cache Poisoning', 'ARP Spoofing / MitM Attack', 'SYN Flood DDoS', 'BGP Hijack'],
      correctIndex: 1,
      explanation: 'Duplicate MAC entries mapping multiple IPs (especially the Default Gateway) to one attacker MAC is the classic indicator of ARP Spoofing Man-in-the-Middle.',
      bookRef: 'Security Interview',
    },
    {
      id: 'nf-4',
      question: 'Which layer in the OSI model adds Port numbers (`80`, `443`, `22`) and packages data into a Segment (or Datagram)?',
      options: ['Layer 2 — Data Link', 'Layer 3 — Network', 'Layer 4 — Transport', 'Layer 5 — Session'],
      correctIndex: 2,
      explanation: 'Layer 4 (Transport: TCP/UDP) handles process-to-process port addressing, reliability, and segmentation.',
      bookRef: 'OSI Basics',
    },
    {
      id: 'nf-5',
      question: 'What command displays the local hop-by-hop L3 path packets take to reach a target server?',
      options: ['arp -a', 'tracert (Windows) / traceroute (Linux)', 'netstat -an', 'nslookup'],
      correctIndex: 1,
      explanation: 'tracert/traceroute increments IP TTL from 1, 2, 3... so each router replies with ICMP Time Exceeded, revealing every hop.',
      bookRef: 'Network Triage',
    },
  ],
  interviews: [
    {
      id: 'nfi-1',
      tag: 'Interview',
      question: 'Walk me through everything that happens when you type `https://example.com` in a browser and press Enter.',
      answer: '1) Browser/OS checks local DNS cache & hosts file -> Recursive DNS query (`UDP 53`) gets Server IP. 2) OS checks `(MyIP & Mask) == (ServerIP & Mask)` -> different subnet, so OS ARPs for Default Gateway MAC. 3) Client runs TCP 3-Way Handshake (`SYN -> SYN-ACK -> ACK`) to Port 443. 4) TLS 1.3 verifies CA cert & negotiates AES session key. 5) Encrypted HTTP GET returns HTML.',
    },
    {
      id: 'nfi-2',
      tag: 'Troubleshooting',
      question: 'User complains: "I can print to the local office printer (`192.168.1.200`), but NO websites open at all." What is your 60-second diagnosis?',
      answer: 'Local LAN printing works -> NIC, Wi-Fi/cable, Switch, and Subnet IP are fine! The failure is at or past the Default Gateway: check missing/wrong Default Gateway (`ipconfig`), WAN link down on router, NAT misconfiguration, or DNS unreachable.',
    },
    {
      id: 'nfi-3',
      tag: 'Security Trap',
      question: 'Why do attackers love ARP Spoofing on public/office Wi-Fi, and how do enterprise switches stop it?',
      answer: 'ARP is stateless and unauthenticated — any host can send unsolicited ARP Replies claiming to be the Gateway (`192.168.1.1`). Enterprise switches stop it using DHCP Snooping (builds trusted IP-MAC binding DB) + Dynamic ARP Inspection (DAI).',
    },
  ],
};

const NET_SUBNET_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'ns-1',
      question: 'How many usable host IP addresses are available inside a `/26` subnet (`255.255.255.192`)?',
      options: ['64', '62', '30', '126'],
      correctIndex: 1,
      explanation: '32 - 26 = 6 host bits -> 2^6 = 64 total addresses. Subtract 2 reserved addresses (Network ID + Broadcast) = 62 usable hosts.',
      bookRef: 'Subnet Interview',
    },
    {
      id: 'ns-2',
      question: 'Your IP is `10.10.20.45/25`. Can you communicate directly via ARP on Layer 2 with `10.10.20.140` without crossing a router?',
      options: ['Yes, both are in 10.10.20.0', 'No — .45 is in 10.10.20.0/25 (.0–.127) and .140 is in .128/25', 'Yes if VLAN matches', 'Only over UDP'],
      correctIndex: 1,
      explanation: 'Bitwise AND with /25 (255.255.255.128) splits .0–.127 and .128–.255. Since subnets differ, OS forwards traffic to Default Gateway.',
      bookRef: 'ANDing Logic',
    },
    {
      id: 'ns-3',
      question: 'In VLSM design, which department subnet MUST be allocated first to avoid address overlap?',
      options: ['Smallest host demand first', 'Alphabetical order', 'Largest host demand first', 'Server subnet last'],
      correctIndex: 2,
      explanation: 'Allocating largest blocks first aligns cleanly on power-of-2 boundaries (/25 -> /26 -> /27) without wasting or colliding address ranges.',
      bookRef: 'VLSM Design',
    },
    {
      id: 'ns-4',
      question: 'What is the compressed valid IPv6 form of `2001:0db8:0000:0000:0000:ff00:0042:8329`?',
      options: ['2001:db8::ff00:42:8329', '2001:0db8::ff00::42:8329', '2001:db8:0:0:0:ff:42:8329', '2001:db8::ff::42:8329'],
      correctIndex: 0,
      explanation: 'Leading zeros per group drop (`0db8` -> `db8`, `0042` -> `42`), and the longest contiguous all-zero run collapses once with `::`.',
      bookRef: 'IPv6 Exam',
    },
    {
      id: 'ns-5',
      question: 'Which IPv4 block is strictly reserved for APIPA (link-local auto-assignment when DHCP fails)?',
      options: ['127.0.0.0/8', '169.254.0.0/16', '172.16.0.0/12', '100.64.0.0/10'],
      correctIndex: 1,
      explanation: 'If a client fails DHCP DORA, Windows/macOS self-assign an address in 169.254.0.0/16 — instant clue that DHCP failed!',
      bookRef: 'Troubleshooting',
    },
  ],
  interviews: [
    {
      id: 'nsi-1',
      tag: 'Interview',
      question: 'In an interview: "You have `192.168.1.0/24` and need subnets for Sales (50 hosts), IT (20 hosts), and a router link (2 hosts)." How do you allocate with VLSM?',
      answer: '1) Sales (needs 50 -> nearest power of 2 is 64 = /26): `192.168.1.0/26` (usable `.1–.62`, bcast `.63`). 2) IT (needs 20 -> 32 = /27): `192.168.1.64/27` (usable `.65–.94`, bcast `.95`). 3) Router P2P link (needs 2 -> 4 = /30): `192.168.1.96/30` (usable `.97–.98`, bcast `.99`). Zero overlap!',
    },
    {
      id: 'nsi-2',
      tag: 'Troubleshooting',
      question: 'A newly imaged Windows laptop shows IP `169.254.88.14` and cannot reach any internal server. What does that tell you immediately?',
      answer: 'That is APIPA (`169.254.0.0/16`), meaning the laptop never got a DHCP response! Check: Ethernet port/VLAN assignment, DHCP server pool exhaustion, or `ip helper-address` missing on the router.',
    },
  ],
};

const NET_TCP_DEFENCE_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'ntd-1',
      question: 'In an Nmap Stealth SYN scan (`nmap -sS`), what packet does the scanner send immediately after receiving `SYN, ACK`?',
      options: ['FIN', 'ACK', 'RST (tearing down before handshake finishes)', 'PSH, ACK'],
      correctIndex: 2,
      explanation: 'Receiving SYN-ACK already confirms the port is OPEN. Sending RST aborts the 3-way handshake so many legacy applications never log a full session.',
      bookRef: 'Nmap & Pentest',
    },
    {
      id: 'ntd-2',
      question: 'Rule #1 of an inbound ACL is `PERMIT TCP ANY -> Web:ANY`, and Rule #2 is `DENY TCP ANY -> Web:22`. What happens to SSH traffic from the Internet?',
      options: ['Blocked by Rule #2', 'Permitted by Rule #1 because firewalls evaluate top-down first-match!', 'Randomly load balanced', 'Dropped by Implicit Deny'],
      correctIndex: 1,
      explanation: 'ACLs evaluate top-to-bottom and stop on the VERY FIRST match. Broad PERMIT rules at the top nullify specific DENY rules below them!',
      bookRef: 'Firewall Security',
    },
    {
      id: 'ntd-3',
      question: 'Which Wireshark display filter isolates initial TCP connection attempts (SYN scans or SYN floods)?',
      options: ['tcp.flags.rst == 1', 'tcp.flags.syn == 1 && tcp.flags.ack == 0', 'ip.proto == 17', 'dns.flags.response == 0'],
      correctIndex: 1,
      explanation: 'SYN=1 with ACK=0 isolates pure initial SYN probes while excluding server SYN-ACK replies.',
      bookRef: 'Wireshark Triage',
    },
    {
      id: 'ntd-4',
      question: 'A Syslog header arrives with `<38>`. Using `PRI = (Facility * 8) + Severity`, what Facility & Severity is it?',
      options: ['Facility 4 (auth) + Severity 6 (Informational)', 'Facility 3 (daemon) + Severity 8', 'Facility 5 + Severity 2', 'Facility 2 + Severity 6'],
      correctIndex: 0,
      explanation: '38 / 8 = 4 remainder 6 -> Facility 4 (security/auth) with Severity 6 (Informational).',
      bookRef: 'SOC Logging',
    },
    {
      id: 'ntd-5',
      question: 'Why does DHCP use UDP 67/68 and DNS use TCP 53 specifically for Zone Transfers (`AXFR`)?',
      options: ['UDP 53 is blocked globally', 'AXFR transfers large complete zone tables reliably, exceeding standard 512-byte UDP DNS datagrams', 'TCP is slower and safer', 'DHCP cannot use ports'],
      correctIndex: 1,
      explanation: 'Normal lookups fit fast single-packet UDP 53, whereas full Zone Transfers (AXFR) & large DNSSEC responses require reliable ordered TCP 53.',
      bookRef: 'DNS Security',
    },
  ],
  interviews: [
    {
      id: 'ntdi-1',
      tag: 'Interview',
      question: 'Stateless ACL vs Stateful Firewall — how do you explain the real-world difference in an interview?',
      answer: 'A Stateless ACL inspects every packet blindly line-by-line (if you want users to browse port 443, you must manually allow ephemeral return ports `1024–65535`, opening huge risk!). A Stateful Firewall keeps a Conntrack session table: once outbound `SYN -> SYN-ACK -> ACK` succeeds, return packets are automatically permitted.',
    },
    {
      id: 'ntdi-2',
      tag: 'Security Trap',
      question: 'Why are `TIME_WAIT` sockets left open after closing TCP connections, and how do DDoS attackers abuse TCP state?',
      answer: 'Client keeps `TIME_WAIT` (`2*MSL`) so delayed stray packets from an old socket do not corrupt a newly opened connection on the same port. Attackers abuse server-side `SYN_RECEIVED` state via SYN Floods, filling the half-open backlog queue until legitimate users cannot connect.',
    },
  ],
};

const LINUX_CORE_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'lc-1',
      question: 'An attacker drops a fake `ls` executable inside `/usr/local/bin/ls`, and `/usr/local/bin` comes BEFORE `/usr/bin` in `$PATH`. How do you catch this immediately?',
      options: ['Run `ls -la` again', 'Run `type -a ls` or `which -a ls` to inspect PATH resolution order', 'Reboot into single-user mode', 'Check `/etc/hostname`'],
      correctIndex: 1,
      explanation: 'type -a lists every matching command in PATH order, immediately exposing if a trojan shadow binary is shadowing `/usr/bin/ls`.',
      bookRef: 'Incident Triage',
    },
    {
      id: 'lc-2',
      question: 'An attacker runs a binary from `/tmp/rat`, deletes the file (`rm /tmp/rat`), yet the process still runs in RAM. Where can DFIR analysts recover the executable bytes?',
      options: ['/var/log/syslog', '/etc/passwd', '/proc/<PID>/exe (deleted symlink pointing to open inode)', '/boot/grub'],
      correctIndex: 2,
      explanation: 'In Linux, `rm` only unlinks the filename; the kernel keeps the inode data alive while any running PID holds it open (`cp /proc/<PID>/exe /tmp/recovered_bin`).',
      bookRef: 'Live Forensics',
    },
    {
      id: 'lc-3',
      question: 'In `command 2>&1 > out.txt` vs `command > out.txt 2>&1`, which redirects BOTH stdout and stderr into `out.txt`?',
      options: ['Only `command 2>&1 > out.txt`', 'Only `command > out.txt 2>&1` (Bash parses left-to-right)', 'Both behave identically', 'Neither redirects stderr'],
      correctIndex: 1,
      explanation: 'Left-to-right evaluation matters! First `> out.txt` points FD 1 to the file, THEN `2>&1` copies FD 1 (the file) into FD 2.',
      bookRef: 'Shell Interview',
    },
    {
      id: 'lc-4',
      question: 'Which command displays ALL listening TCP and UDP sockets along with their owning process PID and name in one command?',
      options: ['df -h', 'sudo ss -tulnp', 'ps -ef | grep port', 'cat /etc/services'],
      correctIndex: 1,
      explanation: '`ss -tulnp` (-t TCP, -u UDP, -l listening, -n numeric, -p process/PID) is the fastest modern Linux socket triage command.',
      bookRef: 'Blue Team CLI',
    },
    {
      id: 'lc-5',
      question: 'What is the difference between `kill -15 PID` (SIGTERM) and `kill -9 PID` (SIGKILL)?',
      options: ['kill -9 lets the app save config files first', 'kill -15 asks politely so the process cleans up/saves state; kill -9 asks Kernel to terminate immediately (cannot be caught)', 'Both do the exact same thing', 'kill -9 reloads configuration'],
      correctIndex: 1,
      explanation: 'Always try SIGTERM (-15) first so databases/logs flush safely; reserve SIGKILL (-9) for hung processes that ignore signals.',
      bookRef: 'Linux Internals',
    },
  ],
  interviews: [
    {
      id: 'lci-1',
      tag: 'Interview',
      question: 'Production web server shows `"No space left on device"`, yet `df -h` says `/` is only 62% full! What TWO things do senior Linux engineers check right away?',
      answer: '1) **Inode exhaustion (`df -i`)**: Millions of tiny session/temp files used up 100% of inodes even though disk GB remains free. 2) **Deleted-but-open files (`lsof +L1`)**: A rotated/deleted huge log file is still held open by a daemon — space will only free when you reload/restart that PID or truncate `/proc/<PID>/fd/<N>`.',
    },
    {
      id: 'lci-2',
      tag: 'Troubleshooting',
      question: 'In auditd logs you see `auid=1002 uid=0 euid=0 tty=pts0 comm="cat"`. Who actually ran this root command?',
      answer: 'User `1002`! `uid=0` changed after running `sudo`/`su`, but `auid` (Audit Login UID) stays permanently pinned to the original authenticated session user.',
    },
    {
      id: 'lci-3',
      tag: 'Real-World Scenario',
      question: 'Write a 1-line Unix pipe to extract the Top 5 IP addresses failing SSH logins from `/var/log/auth.log`.',
      answer: '`grep "Failed password" /var/log/auth.log | awk \'{print $(NF-3)}\' | sort | uniq -c | sort -nr | head -5` (or extract IP regex with `grep -oE \'([0-9]{1,3}\\.){3}[0-9]{1,3}\'`).',
    },
  ],
};

const LINUX_PERMS_BASH_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'lpb-1',
      question: 'A file `secret.txt` owned by `nitesh` has permissions `0077` (`----rwxrwx`). User `nitesh` runs `cat secret.txt`. What happens?',
      options: ['Allowed because Group/Other have rwx', 'DENIED — Kernel matches Owner FIRST (`---`), stops immediately, and never checks Group/Other!', 'Allowed for reads only', 'Only allowed with `umask 022`'],
      correctIndex: 1,
      explanation: 'Linux DAC checks UID 0 -> Owner -> Group -> Other sequentially and STOPS at the first matching category.',
      bookRef: 'Kernel Interview',
    },
    {
      id: 'lpb-2',
      question: 'Why does `/tmp` use `chmod 1777` (`drwxrwxrwt` Sticky Bit) instead of plain `0777`?',
      options: ['To hide filenames', 'To prevent users from deleting or renaming OTHER users\' files inside shared `/tmp`', 'To force root ownership', 'To compress temp files'],
      correctIndex: 1,
      explanation: 'Sticky bit (`1xxx` / `t`) on a shared directory restricts file deletion/renaming strictly to the file owner, directory owner, or root.',
      bookRef: 'Linux Security',
    },
    {
      id: 'lpb-3',
      question: 'Why do security auditors immediately run `find / -perm -4000 -type f 2>/dev/null` during Linux privilege-escalation checks?',
      options: ['To list all bash scripts', 'To find SUID root binaries that execute with Owner (root) privileges regardless of who runs them', 'To locate deleted files', 'To verify swap partitions'],
      correctIndex: 1,
      explanation: 'Misconfigured SUID binaries (`chmod 4xxx`) owned by root allow unprivileged users to escalate to root if abused (GTFOBins).',
      bookRef: 'Kali / PrivEsc',
    },
    {
      id: 'lpb-4',
      question: 'In Bash production automation scripts, what does `set -euo pipefail` enforce at the top of the script?',
      options: ['Fast parallel execution', 'Exit on command error (`-e`), fail on unset variable (`-u`), catch failures inside pipelines (`-o pipefail`)', 'Disable all stderr output', 'Run automatically as sudo'],
      correctIndex: 1,
      explanation: '`set -euo pipefail` prevents dangerous silent failures (like `rm -rf $EMPTY_VAR/*`) by aborting cleanly on errors or undefined variables.',
      bookRef: 'Bash Scripting',
    },
    {
      id: 'lpb-5',
      question: 'What is `$?` immediately after running `grep "root" /etc/passwd` when a match is found?',
      options: ['The matched line string', '0 (indicating command success)', 'The PID of grep', '1'],
      correctIndex: 1,
      explanation: 'Every Unix command sets exit code `$?`: `0` means success/found, non-zero (`1`, `2`, etc.) indicates failure or no match.',
      bookRef: 'Bash Exit Codes',
    },
  ],
  interviews: [
    {
      id: 'lpbi-1',
      tag: 'Interview',
      question: 'If `umask` is `027`, what exact permissions do newly created regular files and directories get?',
      answer: 'Files subtract umask from `666` (`666 & ~027 = 640` -> `rw-r-----`). Directories subtract umask from `777` (`777 & ~027 = 750` -> `rwxr-x---`). Note: umask never grants execute `+x` to new files automatically!',
    },
    {
      id: 'lpbi-2',
      tag: 'Troubleshooting',
      question: 'You granted `setfacl -m u:alice:rwx report.log`, yet `getfacl` shows `user:alice:rwx #effective:r--`. Why can Alice NOT write to the file?',
      answer: 'The POSIX ACL `mask::` entry acts as an upper ceiling (`AND` filter) for all named users and groups! Since `mask::r--` only permits read, Alice\'s effective access clips to `r--` until you widen the mask (`setfacl -m m::rwx report.log`).',
    },
  ],
};

const WINDOWS_SOC_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'ws-1',
      question: 'An EDR alert flags `svchost.exe` spawned by `explorer.exe` running from `C:\\Users\\Public\\svchost.exe`. Why is this immediate High Priority?',
      options: ['Legitimate Windows svchost only runs from System32 and ALWAYS has parent `services.exe`', 'explorer.exe never uses network', 'svchost only runs in Safe Mode', 'Users folder cannot run EXEs'],
      correctIndex: 0,
      explanation: 'Real `svchost.exe` lives strictly in `C:\\Windows\\System32\\svchost.exe` and its parent process MUST be `services.exe`. Any other parent or path is masquerading.',
      bookRef: 'SOC Interview',
    },
    {
      id: 'ws-2',
      question: 'Which Security Event ID proves someone cleared the Windows Security Event Log (anti-forensics)?',
      options: ['4624', '1102', '4688', '7045'],
      correctIndex: 1,
      explanation: 'Event ID 1102 logs Security audit log clearing with SubjectUserName; System log Event 104 records clearing of other channels.',
      bookRef: 'Win DFIR',
    },
    {
      id: 'ws-3',
      question: 'What encoding does PowerShell `-EncodedCommand` (`-enc`) expect so SOC analysts can decode suspicious commands cleanly?',
      options: ['Hex UTF-8', 'Base64-encoded UTF-16LE bytes', 'ROT13 ASCII', 'URL-encoded UTF-8'],
      correctIndex: 1,
      explanation: 'PowerShell `-EncodedCommand` always decodes Base64 as UTF-16LE (little-endian 2 bytes per character). Decoding as UTF-8 shows null bytes between letters!',
      bookRef: 'SOC Blue Team',
    },
    {
      id: 'ws-4',
      question: 'When `4624` Logon Type = `10` appears from an external IP at 3 AM, what kind of logon happened?',
      options: ['Interactive local keyboard logon', 'RemoteInteractive (RDP Terminal Services)', 'Service startup logon', 'Batch scheduled task'],
      correctIndex: 1,
      explanation: 'Logon Type 2 = Local Console, 3 = Network (SMB/WinRM), 10 = RemoteInteractive (RDP)!',
      bookRef: 'Windows Logs',
    },
    {
      id: 'ws-5',
      question: 'Why does `try { Get-Item C:\\missing } catch { "Caught!" }` fail to enter the `catch` block in PowerShell unless you add `-ErrorAction Stop`?',
      options: ['try/catch is deprecated in PS 7', 'PowerShell cmdlets throw non-terminating errors by default; `-ErrorAction Stop` converts them into terminating exceptions', 'ExecutionPolicy blocks catch', 'Requires Admin UAC'],
      correctIndex: 1,
      explanation: 'PowerShell distinguishes non-terminating errors from terminating exceptions. Adding `-ErrorAction Stop` guarantees `catch` fires reliably.',
      bookRef: 'PowerShell Automation',
    },
  ],
  interviews: [
    {
      id: 'wsi-1',
      tag: 'Interview',
      question: 'SOC Scenario: You see Event ID `7045` (New Service Installed) referencing `cmd.exe /c powershell -enc ...`. Walk through your triage steps.',
      answer: '1) Decode `-enc` Base64 using UTF-16LE to reveal the exact stage-1 URL/command. 2) Check who installed the service (`SubjectUserName` / `4624` LogonID just before `7045`). 3) Pivot to Sysmon Event `1` (process tree) + `3` (C2 IP/port) + `11` (dropped files). 4) Check persistence keys (`HKLM\\System\\CurrentControlSet\\Services`) & isolate host if malicious.',
    },
    {
      id: 'wsi-2',
      tag: 'Real-World Scenario',
      question: 'What makes `lsass.exe` (PID consistency & memory dumps) one of the most heavily monitored processes in enterprise Windows networks?',
      answer: '`lsass.exe` enforces local security policy and caches Kerberos tickets & NTLM/logon hashes in RAM. Exactly ONE instance should run, ALWAYS parented by `wininit.exe`. Any tool opening `PROCESS_VM_READ` handles to `lsass.exe` (Sysmon Event `10`) signals Mimikatz / credential dumping!',
    },
  ],
};

const WINDOWS_INTERNALS_AD_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'wa-1',
      question: 'Which disk file stores a local user\'s `HKEY_CURRENT_USER` (HKCU) settings including persistence `Run` keys?',
      options: ['C:\\Windows\\System32\\config\\SAM', 'C:\\Users\\<user>\\NTUSER.DAT', 'C:\\Windows\\System32\\config\\SYSTEM', 'bootmgr'],
      correctIndex: 1,
      explanation: 'NTUSER.DAT holds per-user HKCU registry keys (and UsrClass.dat holds HKCU\\Software\\Classes such as ShellBags).',
      bookRef: 'Registry Forensics',
    },
    {
      id: 'wa-2',
      question: 'On an offline forensic disk image (`SYSTEM` hive), `CurrentControlSet` does not exist. How do you know whether `ControlSet001` or `ControlSet002` was active?',
      options: ['Always pick ControlSet001', 'Read `Select\\Current` inside the offline SYSTEM hive', 'Check `NTUSER.DAT`', 'Read `SAM\\Domains`'],
      correctIndex: 1,
      explanation: 'CurrentControlSet is created in memory at boot. Offline analysts check `SYSTEM\\Select\\Current` to resolve the active numbered ControlSet.',
      bookRef: 'DFIR Interview',
    },
    {
      id: 'wa-3',
      question: 'On an NTFS folder, Group A has Explicit ALLOW (`Modify`), and User Alice (member of Group A) has Explicit DENY (`Write`). What happens when Alice tries to write?',
      options: ['Allowed via Group A', 'DENIED — NTFS evaluates Explicit DENY before Explicit ALLOW', 'Prompted by UAC', 'Depends on folder owner'],
      correctIndex: 1,
      explanation: 'NTFS DACL precedence: Explicit DENY -> Explicit ALLOW -> Inherited DENY -> Inherited ALLOW. Explicit DENY always wins.',
      bookRef: 'Windows ACLs',
    },
    {
      id: 'wa-4',
      question: 'Why does an Administrator account run `notepad.exe` at Medium Integrity Level until clicking "Run as Administrator"?',
      options: ['Account lacks privileges', 'UAC Split Token issues a Filtered Medium token for daily safety and swaps to the High Admin token only on UAC elevation', 'Defender sandbox', 'Broken GPO'],
      correctIndex: 1,
      explanation: 'UAC Split Token ensures malware launched during normal browsing runs only with Medium integrity, protecting OS directories and HKLM.',
      bookRef: 'Windows Security',
    },
    {
      id: 'wa-5',
      question: 'If Active Directory Domain Controller clock drifts by 12 minutes from client workstations, what authentication protocol breaks immediately?',
      options: ['NTLM', 'Kerberos (Port 88 — rejects tickets outside 5-minute clock skew window)', 'DNS', 'SMB Signing'],
      correctIndex: 1,
      explanation: 'Kerberos embeds strict timestamps inside TGT/TGS authenticators to stop replay attacks — skew > 5 minutes causes `KRB_AP_ERR_SKEW`.',
      bookRef: 'AD Interview',
    },
  ],
  interviews: [
    {
      id: 'wai-1',
      tag: 'Interview',
      question: 'Explain GPO Precedence order (`LSDOU`) and what happens when `Enforced` vs `Block Inheritance` conflict.',
      answer: 'Group Policy applies in `LSDOU` order: Local -> Site -> Domain -> OU (last/closest OU wins by default). If an OU sets `Block Inheritance`, Domain policies skip it — EXCEPT policies marked `Enforced` (No Override), which ALWAYS win over Block Inheritance!',
    },
    {
      id: 'wai-2',
      tag: 'Security Trap',
      question: 'Why is Kerberoasting possible for ANY normal domain user without needing Domain Admin rights first?',
      answer: 'Any authenticated domain user with a valid TGT can legitimately request a TGS service ticket (`TGS-REQ`) for any SPN service account (like SQL Server). That TGS ticket is encrypted with the service account\'s password hash — allowing the attacker to crack weak service passwords offline with zero extra network noise!',
    },
  ],
};

const PYTHON_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'pyq-1',
      question: 'When analyzing logs in Python, why is `counts.get(ip, 0) + 1` safer than `counts[ip] += 1`?',
      options: ['Shorter memory footprint', 'Prevents `KeyError` crash on the first occurrence of an unseen IP', 'Automatically sorts the dictionary', 'Runs across multiple CPU cores'],
      correctIndex: 1,
      explanation: '`d.get(key, default)` safely returns `0` instead of crashing with `KeyError` when an IP appears for the first time.',
      bookRef: 'Python Interview',
    },
    {
      id: 'pyq-2',
      question: 'Why must Python scripts verify HMAC signatures with `hmac.compare_digest(a, b)` instead of `a == b`?',
      options: ['Works only with bytes', 'Prevents timing side-channel attacks via constant-time comparison', 'Hashes faster', 'Ignores whitespace'],
      correctIndex: 1,
      explanation: 'Standard `==` stops on the first mismatched byte, leaking timing clues. `hmac.compare_digest` always checks in constant time.',
      bookRef: 'Secure Coding',
    },
    {
      id: 'pyq-3',
      question: 'Why do File Integrity Monitoring (FIM) scripts read files in `65536`-byte (64KB) chunks when hashing large ISOs or logs?',
      options: ['SHA-256 only accepts 64KB files', 'Keeps RAM usage constant so a 10 GB file does not cause Out-Of-Memory crash', 'Makes hashes shorter', 'Faster disk formatting'],
      correctIndex: 1,
      explanation: 'Calling `f.read()` loads the entire multi-GB file into RAM. Chunked `h.update(chunk)` handles infinite file sizes using tiny constant RAM.',
      bookRef: 'Python FIM',
    },
    {
      id: 'pyq-4',
      question: 'What is the time-complexity benefit of using `collections.deque` in a 60-second brute-force sliding window detector?',
      options: ['O(1) `popleft()` drops expired timestamps cleanly without shifting the entire list', 'Encrypts IP addresses', 'Saves results directly to SQLite', 'Avoids regex imports'],
      correctIndex: 0,
      explanation: 'List `pop(0)` shifts every remaining element (`O(n)`), whereas `deque.popleft()` is instant `O(1)`.',
      bookRef: 'Auto A3 SOC',
    },
    {
      id: 'pyq-5',
      question: 'When running OS commands via `subprocess.run()`, why MUST security tools pass a list (`["ping", "-c", "1", host]`) with `shell=False` instead of `shell=True`?',
      options: ['Faster output coloring', 'Stops Command Injection attacks (`host = "8.8.8.8; rm -rf /"`) because shell metacharacters are not interpreted', 'Works without PATH', 'Only Python 2 required shell=True'],
      correctIndex: 1,
      explanation: '`shell=True` passes strings through `/bin/sh -c`, allowing `;`, `|`, `$()` command injection if user input reaches the command.',
      bookRef: 'AppSec Interview',
    },
  ],
  interviews: [
    {
      id: 'pyi-1',
      tag: 'Interview',
      question: 'How do `List`, `Tuple`, `Set`, and `Dict` differ in mutability, ordering, and lookup performance?',
      answer: '**List `[]`**: Ordered, mutable, O(n) membership check. **Tuple `()`**: Ordered, immutable (safe for fixed config/dict keys). **Set `{}`**: Unordered unique items only, **O(1)** `in` lookup (perfect for IP blocklists!). **Dict `{k:v}`**: Key-value hash map with **O(1)** key lookup.',
    },
    {
      id: 'pyi-2',
      tag: 'Real-World Scenario',
      question: 'A junior dev wrote `if hmac_val == expected:` in an API webhook verifier. Why did security audit flag it?',
      answer: 'Timing Attack vulnerability! Standard `==` returns `False` faster when byte 0 differs than when bytes 0..30 match. Replace with `hmac.compare_digest(hmac_val, expected)`.',
    },
  ],
};

const C_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'cq-1',
      question: 'Given `int *p = 0x1000;` (where `sizeof(int) == 4`), what memory address does `p + 3` evaluate to?',
      options: ['0x1003', '0x100c (12 bytes ahead = 3 * 4)', '0x1004', 'Segmentation fault immediately'],
      correctIndex: 1,
      explanation: 'Pointer arithmetic scales by `sizeof(*p)`. `3 * 4 bytes = 12 bytes = 0xC`, so `0x1000 + 12 = 0x100C`.',
      bookRef: 'C Pointers Interview',
    },
    {
      id: 'cq-2',
      question: 'Why must you set `ptr = NULL;` immediately after calling `free(ptr);`?',
      options: ['To erase the heap memory to zeros', 'To avoid Dangling Pointers & Use-After-Free / Double-Free vulnerabilities (`free(NULL)` is safe no-op)', 'Required by gcc syntax', 'Frees stack variables too'],
      correctIndex: 1,
      explanation: 'Use-After-Free (UAF) & Double-Free are top C memory corruption bugs. Resetting `ptr = NULL` prevents accidental reuse (`free(NULL)` safely does nothing).',
      bookRef: 'Memory Security',
    },
    {
      id: 'cq-3',
      question: 'Why was `gets(buf)` completely removed from C11/modern compilers and replaced with `fgets(buf, sizeof(buf), stdin)`?',
      options: ['gets does not read spaces', 'gets ignores buffer length, trivially causing Stack Buffer Overflows (overwriting return address)', 'fgets is slower', 'gets cannot handle newlines'],
      correctIndex: 1,
      explanation: '`gets()` keeps writing past `buf` on the stack until `\n`, letting attackers overwrite RIP/saved return address for Remote Code Execution.',
      bookRef: 'Exploit Dev Basics',
    },
    {
      id: 'cq-4',
      question: 'Which traversal of a Binary Search Tree (BST) ALWAYS prints all values in sorted ascending order?',
      options: ['Preorder (Root -> Left -> Right)', 'Inorder (Left -> Root -> Right)', 'Postorder (Left -> Right -> Root)', 'Level-order BFS'],
      correctIndex: 1,
      explanation: 'Because every Left child < Root < Right child in a BST, Inorder traversal visits nodes from smallest to largest.',
      bookRef: 'DS&A Interview',
    },
    {
      id: 'cq-5',
      question: 'In a C process memory map, how do Stack and Heap grow relative to each other, and what happens if Stack never stops growing (infinite recursion)?',
      options: ['Both grow down', 'Heap grows UP (malloc); Stack grows DOWN — infinite recursion triggers Stack Overflow (SIGSEGV)', 'Heap is read-only', 'Stack stores malloc blocks'],
      correctIndex: 1,
      explanation: 'Infinite recursion pushes endless stack frames (`RetAddr + locals`) downward until hitting guard pages -> Segmentation Fault.',
      bookRef: 'C Architecture',
    },
  ],
  interviews: [
    {
      id: 'ci-1',
      tag: 'Interview',
      question: 'Stack vs Heap in C — when do you use `malloc()` vs local variables, and what happens if you return a pointer to a local stack variable?',
      answer: 'Local variables live on the **Stack** (auto-freed when the function returns!). Returning `&localVar` returns a dangling pointer to popped stack memory -> undefined garbage! Data that must outlive the function belongs on the **Heap** via `malloc()` and must be explicitly `free()`d later.',
    },
    {
      id: 'ci-2',
      tag: 'Security Trap',
      question: 'Spot TWO bugs in: `char *p = malloc(16); free(p); strcpy(p, argv[1]);`',
      answer: '1) **Use-After-Free (UAF)**: `strcpy(p, ...)` writes into already-freed heap memory! 2) **Heap Buffer Overflow / Unchecked Return**: `malloc` could return `NULL`, and `strcpy` does zero length check against `argv[1]` (use `strncpy`/`snprintf` and set `p = NULL` after `free`).',
    },
  ],
};

const EXCEL_PACK: TopicQuestionsPack = {
  mcqs: [
    {
      id: 'exq-1',
      question: 'You write `=A2*$B$1` in cell `C2` and drag it down to `C10`. What happens inside cell `C5`?',
      options: ['=A2*$B$1', '=A5*$B$4', '=A5*$B$1 (A5 shifts relative, $B$1 stays locked)', '=A$5*B1'],
      correctIndex: 2,
      explanation: '`$` locks Column B and Row 1 unconditionally (`Absolute Reference`). Without `$`, `A2` increments naturally per row.',
      bookRef: 'Excel Interview',
    },
    {
      id: 'exq-2',
      question: 'Why do modern analysts prefer `XLOOKUP` over `VLOOKUP(..., FALSE)`?',
      options: ['XLOOKUP works only on numbers', 'XLOOKUP searches both left & right, handles missing defaults cleanly, and does not break when new columns are inserted', 'VLOOKUP cannot return text', 'XLOOKUP disables sorting'],
      correctIndex: 1,
      explanation: 'VLOOKUP relies on fragile hard-coded column index numbers (`col_index=4`) and only looks rightward; XLOOKUP uses explicit lookup & return arrays.',
      bookRef: 'Excel Modern',
    },
    {
      id: 'exq-3',
      question: 'Imported CSV names look like `"  nitesh   sharma "` with inconsistent spaces & casing. Which formula fixes both in one shot?',
      options: ['=SUM(A2)', '=PROPER(TRIM(A2))', '=COUNTIF(A2,"*")', '=LEFT(A2,5)'],
      correctIndex: 1,
      explanation: '`TRIM()` removes leading, trailing, and duplicate internal spaces; `PROPER()` converts to Title Case (`"Nitesh Sharma"`).',
      bookRef: 'Data Cleaning',
    },
    {
      id: 'exq-4',
      question: 'What two shortcuts instantly (1) convert a dataset into an auto-expanding Excel Table, and (2) insert `=SUM(...)` below a numeric column?',
      options: ['Ctrl+F & Ctrl+H', 'Ctrl+T & Alt+=', 'Ctrl+Z & F2', 'Ctrl+S & Ctrl+B'],
      correctIndex: 1,
      explanation: '`Ctrl+T` creates a dynamic Excel Table (auto filters + formulas expand automatically); `Alt+=` inserts AutoSum!',
      bookRef: 'Speed Productivity',
    },
  ],
  interviews: [
    {
      id: 'exi-1',
      tag: 'Interview',
      question: 'How do you handle `#N/A` errors gracefully inside reports using `VLOOKUP` vs `XLOOKUP`?',
      answer: 'In `VLOOKUP`, wrap with `=IFERROR(VLOOKUP(...), "Not Found")`. In `XLOOKUP`, it is built straight into the 4th parameter: `=XLOOKUP(A2, IDs, Names, "Not Found")`!',
    },
    {
      id: 'exi-2',
      tag: 'Real-World Scenario',
      question: 'Why should you ALWAYS convert raw data into a Table (`Ctrl+T`) BEFORE creating a PivotTable or Dashboard?',
      answer: 'With a plain range (`A1:D100`), pasting 50 new rows tomorrow requires manually editing the Pivot data source (`A1:D150`). A Table (`Ctrl+T`) auto-expands so clicking **Refresh All (`Ctrl+Alt+F5`)** immediately updates every PivotChart & Slicer!',
    },
  ],
};

export function getQuestionsPackForChapter(ch: RawBookChapter, wb: WorkbenchId): TopicQuestionsPack {
  if (ch.trackId === 'networking') {
    if (wb === 'net-subnet') return NET_SUBNET_PACK;
    if (wb === 'net-tcp' || wb === 'net-defence') return NET_TCP_DEFENCE_PACK;
    return NET_FOUNDATIONS_PACK;
  }
  if (ch.trackId === 'linux') {
    if (wb === 'linux-perms' || wb === 'linux-bash') return LINUX_PERMS_BASH_PACK;
    return LINUX_CORE_PACK;
  }
  if (ch.trackId === 'windows') {
    if (wb === 'win-events') return WINDOWS_SOC_PACK;
    return WINDOWS_INTERNALS_AD_PACK;
  }
  if (ch.trackId === 'python') return PYTHON_PACK;
  if (ch.trackId === 'c-lang') return C_PACK;
  return EXCEL_PACK;
}
