import type { ChapterVisualizerPack } from '../../types/visualExplorer';
import { buildScenario, NET_SOC_NODES, SYS_HOST_NODES } from './builders';

export const LINUX_WINDOWS_EXTRA_PACKS: Record<string, ChapterVisualizerPack> = {
  'linux-part0-q6': {
    chapterId: 'linux-part0-q6',
    scenarios: [
      buildScenario({
        id: 'lin-q6-pipes',
        tabLabel: 'Topic 1: Standard Streams (`>` Overwrite vs `>>` Append vs `|` Pipe)',
        isImportant: true,
        matchKeywords: ['q6', 'pipe', 'redirect', '>', '>>', 'stderr', '2>', 'tee'],
        kind: 'system',
        acronym: 'STREAMS',
        fullName: 'FD 0 (stdin), FD 1 (stdout), FD 2 (stderr), `>` vs `>>` & `|`',
        layerBadge: 'LINUX • STREAMS',
        overview: 'Every Linux command reads FD 0 (stdin) and separates normal output FD 1 (stdout) from errors FD 2 (stderr). Knowing `>` vs `>>` avoids wiping live logs!',
        specs: [
          { label: '> vs >>', value: '`>` ERASES & overwrites file | `>>` appends safely!' },
          { label: 'STDERR (2>)', value: '2>/dev/null silences "Permission denied" noise' },
          { label: 'PIPE (|)', value: 'Connects stdout of Cmd1 directly into stdin of Cmd2' },
        ],
        nodes: SYS_HOST_NODES,
        interactiveModes: [
          {
            id: 'overwrite-oops',
            label: 'Mistake: Single `>` on Log',
            status: 'fault',
            badge: 'WIPES PREVIOUS LOGS',
            summary: 'Running `date > notes.log` destroys all previous lines in `notes.log` cleanly! Always use `>>` when adding entries.',
            samjho: 'Single `>` file ko khali karke naya likhta hai (Danger!). Purani lines bachani ho to hamesha double `>>` lagayein!',
            highlightNodes: ['k', 'd'],
            brokenLinks: [{ from: 'k', to: 'd', label: '> Overwrites Existing Content!' }],
          },
          {
            id: 'pipe-2devnull',
            label: 'Clean: `2>/dev/null | grep`',
            status: 'healthy',
            badge: 'NOISE SUPPRESSED',
            summary: '`find / -perm -4000 2>/dev/null | sort` sends errors (FD 2) to black hole `/dev/null` while piping ONLY clean stdout (FD 1) forward.',
            samjho: '`2>/dev/null` saare faltu "Permission denied" errors kachre mein bhej deta hai aur `|` pipe aage sirf asli result pass karta hai!',
            highlightNodes: ['u', 'k', 'd'],
            activeLinks: [
              { from: 'u', to: 'k', label: 'FD 1 -> Pipe |' },
              { from: 'k', to: 'd', label: 'FD 2 -> /dev/null' },
            ],
          },
        ],
        compareMatrix: {
          title: 'Linux I/O Redirection Quick Reference',
          headers: ['Operator', 'FD Stream', 'Action'],
          rows: [
            ['cmd > file', 'FD 1 (stdout)', 'Creates or OVERWRITES file completely'],
            ['cmd >> file', 'FD 1 (stdout)', 'Appends to end without erasing'],
            ['cmd 2> err.txt', 'FD 2 (stderr)', 'Saves ONLY error messages'],
            ['cmd &> all.txt', 'FD 1 + FD 2', 'Redirects both normal output and errors'],
            ['cmd1 | cmd2', 'stdout -> stdin', 'Passes output live into next filter command'],
          ],
        },
        steps: [
          { title: 'SPLIT STDOUT (1) FROM STDERR (2)', subtitle: 'OS kernel keeps errors separate from valid output data', detail: 'Separating errors prevents error banners from corrupting piped JSON/IP data.', samjho: 'Normal output (FD 1) aur Errors (FD 2) do alag pipes se aate hain taaki pipeline gandi na ho.', from: 'u', to: 'k', linkLabel: 'Split FD 1 & FD 2', proto: 'FDS', tone: 'blue', size: '0/1/2' },
          { title: 'CHAIN COMMANDS VIA `|` PIPE', subtitle: 'cat auth.log | grep Failed | wc -l', detail: 'Kernel streams bytes in memory between processes without writing slow temporary files.', samjho: 'Pipe (`|`) bina temporary file banaye ek command ka output doosre ke pet mein daal deta hai!', from: 'k', to: 'd', linkLabel: 'Stream via Pipe -> Result', proto: 'PIPE', tone: 'green', size: 'RAM' },
        ],
      }),
    ],
  },

  'linux-part1-ch5': {
    chapterId: 'linux-part1-ch5',
    scenarios: [
      buildScenario({
        id: 'lin5-inodes-links',
        tabLabel: 'Topic 1: Inodes, Hard Links vs Symlinks & `/proc`',
        isImportant: true,
        matchKeywords: ['ch 5', 'fhs', 'inode', 'hard link', 'symlink', 'soft link', '/proc'],
        kind: 'system',
        acronym: 'INODES',
        fullName: 'How Linux Separates Filenames from Disk Inodes (`stat`, `ln`, `ln -s`)',
        layerBadge: 'LINUX • FHS / INODE',
        overview: 'Filenames live inside directories, NOT on the file itself! Every file metadata block is an **Inode** (`ls -li`). Deleting an open file while a process still runs keeps the Inode alive in `/proc/<pid>/fd`!',
        specs: [
          { label: 'HARD LINK (`ln`)', value: 'Points directly to SAME Inode # (survives original delete!)' },
          { label: 'SYMLINK (`ln -s`)', value: 'Shortcut path -> breaks if target moves/deletes!' },
          { label: 'FORENSICS TRICK', value: 'Malware deleted from disk stays recoverable in `/proc/<pid>/exe`!' },
        ],
        interactiveModes: [
          {
            id: 'del-hardlink',
            label: 'Delete Original: Hard vs Soft Link',
            status: 'compare',
            badge: 'INODE SURVIVES ON HARD LINK',
            summary: 'Delete `orig.txt`: Soft Link (`ln -s`) turns RED/dangling! Hard Link keeps the full file readable because Inode link count drops 2 -> 1 (data deleted ONLY at link count 0!).',
            samjho: 'Original file delete karte hi Symlink (shortcut) toot jata hai, par Hard Link bilkul zinda rehta hai kyunki wo asli Inode number se juda hota hai!',
            highlightNodes: ['u', 'k', 'd'],
            brokenLinks: [{ from: 'u', to: 'k', label: 'Symlink Dangling!' }],
            activeLinks: [{ from: 'k', to: 'd', label: 'Hard Link Still Valid (Inode #9402)' }],
          },
        ],
        compareMatrix: {
          title: 'Hard Link vs Symbolic (Soft) Link',
          headers: ['Property', 'Hard Link (`ln a b`)', 'Symbolic Link (`ln -s a b`)'],
          rows: [
            ['Inode Number', 'IDENTICAL Inode to original', 'Gets its OWN new Inode'],
            ['If Original Deleted', 'Data survives (link count decrements)', 'Breaks cleanly (Dangling pointer)'],
            ['Across Disks / Partitions', 'Not allowed (same filesystem only)', 'Works across partitions & dirs'],
          ],
        },
        steps: [
          { title: 'FILENAME -> INODE -> DISK BLOCKS', subtitle: '`ls -li` prints Inode numbers holding size, UID & MACB timestamps', detail: 'Inode stores permissions, owner, timestamps, and block pointers—NOT the filename string.', samjho: 'Inode file ka asli Aadhaar Card hai (permissions, timestamps, disk blocks sab yahin rehta hai — sirf naam directory mein likha hota hai).', from: 'u', to: 'k', linkLabel: 'Name -> Inode #9402', proto: 'INODE', tone: 'blue', size: '128 B' },
          { title: 'DFIR RECOVERY IN `/proc/<pid>/exe`', subtitle: 'Deleted running malware stays pinned by kernel FD', detail: 'When malware deletes itself after launch, responders copy `/proc/<pid>/exe` because the open handle keeps the inode allocated.', samjho: 'Hacker agar running malware ko `rm` bhi kar de, tab tak wo `/proc/<pid>/exe` mein zinda mil jata hai jab tak process chal raha hai!', from: 'k', to: 'd', linkLabel: 'Inspect /proc/<pid>/fd', proto: 'DFIR', tone: 'green', size: 'Binary' },
        ],
      }),
    ],
  },

  'linux-part3-ch15': {
    chapterId: 'linux-part3-ch15',
    scenarios: [
      buildScenario({
        id: 'lin15-ssh-breach',
        tabLabel: 'Topic 1: Auth Logs (`/var/log/auth.log`) & SSH Triage',
        isImportant: true,
        matchKeywords: ['ch 15', 'auth', 'ssh', 'sudo', 'kernel log', 'breach triage', 'journalctl'],
        kind: 'system',
        acronym: 'SSH TRIAGE',
        fullName: 'Tracking SSH Brute Force -> Compromise -> `sudo` Escalation',
        layerBadge: 'LINUX • BREACH IR',
        overview: 'Linux stores authentication telemetry in `/var/log/auth.log` (Debian/Ubuntu) or `/var/log/secure` (RHEL) and `journalctl -u ssh`.',
        specs: [
          { label: 'AUTH LOG', value: '/var/log/auth.log (Failed password / Accepted publickey)' },
          { label: 'W / LAST', value: '`who`, `w`, `last -ai`, `lastb` (failed logins)' },
          { label: 'BREACH PIVOT', value: 'Failed spam -> 1 Accepted -> `sudo` TTY execution!' },
        ],
        nodes: SYS_HOST_NODES,
        interactiveModes: [
          {
            id: 'ssh-compromise',
            label: 'Detect: Brute Force Succeeds',
            status: 'fault',
            badge: 'BREACH CONFIRMED!',
            summary: '400x `"Failed password for root from 198.51.100.99"` followed at 02:14 by `"Accepted password for dev"` + `"sudo: dev : COMMAND=/bin/bash"` confirms account takeover!',
            samjho: 'Sirf `"Failed password"` scan hota hai — par uske turant baad `"Accepted"` aur phir `"sudo COMMAND=..."` dikhe to 100% server hack ho chuka hai!',
            highlightNodes: ['u', 'k', 'd'],
            activeLinks: [{ from: 'u', to: 'd', label: 'Failed -> Accepted -> sudo!', attack: true }],
          },
        ],
        steps: [
          { title: 'EXTRACT TOP ATTACKING IPS', subtitle: 'grep "Failed password" /var/log/auth.log | awk ...', detail: 'Group failed authentication attempts by source IP to find automated credential-stuffing bots.', samjho: 'Grep + awk + sort | uniq -c se seconds mein top brute-force IPs nikal aate hain.', from: 'u', to: 'k', linkLabel: 'Filter Failed Attempts', proto: 'TRIAGE', tone: 'amber', size: 'Logs' },
          { title: 'CHECK `Accepted` + `sudo` PRIV ESCALATION', subtitle: 'Verify whether any attacker IP actually logged in!', detail: 'Filter `grep "Accepted" /var/log/auth.log` and correlate login UID with `sudo` log events & `last`.', samjho: 'Accepted login aur uske baad sudo logs milte hi session kill karke key rotate + IP block karo!', from: 'k', to: 'd', linkLabel: 'Correlate Accepted + Sudo', proto: 'INCIDENT', tone: 'rose', size: 'Alert' },
        ],
      }),
    ],
  },

  'windows-part1-ch10': {
    chapterId: 'windows-part1-ch10',
    scenarios: [
      buildScenario({
        id: 'win10-persistence',
        tabLabel: 'Topic 1: Persistence Hives, Scheduled Tasks & WMI',
        isImportant: true,
        matchKeywords: ['ch 10', 'processes', 'services', 'scheduled tasks', 'persistence', 'wmi', 'sysinternals'],
        kind: 'system',
        acronym: 'PERSISTENCE',
        fullName: 'How Malware Survives Reboots & How SOC Hunts With Sysinternals Autoruns',
        layerBadge: 'WINDOWS • PERSIST',
        overview: 'After initial shell access, attackers install persistence via Registry Run keys, rogue Services (Event 7045), Scheduled Tasks (Event 4698), or fileless WMI Event Subscriptions.',
        specs: [
          { label: 'RUN KEYS (T1547)', value: 'HKCU / HKLM\\...\\CurrentVersion\\Run' },
          { label: 'SERVICES / TASKS', value: 'Event 7045 (New Service) | 4698 (New Task)' },
          { label: 'HUNT TOOL', value: 'Sysinternals Autoruns + Process Explorer (Signer Check!)' },
        ],
        compareMatrix: {
          title: 'Top 4 Windows Persistence Mechanisms & Event Telemetry',
          headers: ['Technique', 'Where Stored', 'Security / System Event ID'],
          rows: [
            ['Registry Run Key', 'HKCU / HKLM\\Software\\Microsoft\\...\\Run', 'Sysmon Event 12 / 13'],
            ['Rogue Windows Service', 'HKLM\\SYSTEM\\CurrentControlSet\\Services', 'System 7045 / Security 4697'],
            ['Scheduled Task', 'C:\\Windows\\System32\\Tasks', 'Security 4698 / Sysmon 1 (`schtasks`)'],
            ['WMI Event Subscription', 'CIM Repository (Filter + Consumer)', 'Sysmon 19 / 20 / 21 (Fileless!)'],
          ],
        },
        steps: [
          { title: 'MALWARE WRITES STARTUP PERSISTENCE', subtitle: 'Drops updater.exe in %APPDATA% & registers Run/Task entry', detail: 'Attacker schedules payload to relaunch automatically as SYSTEM or user on every boot.', samjho: 'Restart hone ke baad bhi virus chalta rahe isliye attacker Registry Run ya Scheduled Task mein apna path chipka deta hai.', from: 'u', to: 'k', linkLabel: 'Create Service / SchTask', attack: true, proto: 'PERSIST', tone: 'rose', size: '4698' },
          { title: 'AUTORUNS + UNSIGNED BINARY HUNT', subtitle: 'Verify digital signature & image path outside System32', detail: 'Checking verified publisher signatures exposes unsigned scripts masquerading in `%APPDATA%`.', samjho: 'Sysinternals Autoruns + Event 7045/4698 check karke bina signature wale startup entries turant pakad sakte ho!', from: 'k', to: 'd', linkLabel: 'Autoruns + Event 7045 Audit', proto: 'HUNTER', tone: 'green', size: 'Clean' },
        ],
      }),
    ],
  },

  'networking-vol3-ch58': {
    chapterId: 'networking-vol3-ch58',
    scenarios: [
      buildScenario({
        id: 'net58-hostfw',
        tabLabel: 'Topic 1: Netfilter Hooks (`iptables`/`nftables`) vs Windows FW',
        isImportant: true,
        matchKeywords: ['58.', 'netfilter', 'iptables', 'nftables', 'defender firewall', 'ufw'],
        kind: 'packet',
        acronym: 'HOST FW',
        fullName: 'Linux Netfilter Stateful Tables (`INPUT/FORWARD/OUTPUT`) & Windows Profiles',
        osiLayer: 4,
        overview: 'Host firewalls block lateral SSH/SMB movement even AFTER the perimeter firewall is bypassed! Rules match top-to-bottom—first match wins.',
        specs: [
          { label: 'CHAINS', value: 'INPUT (to host) | OUTPUT (from host) | FORWARD (router)' },
          { label: 'STATEFUL RULE', value: '`-m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT`' },
          { label: 'WINDOWS PROFILE', value: 'Domain vs Private vs Public (Strictest on untrusted Wi-Fi!)' },
        ],
        interactiveModes: [
          {
            id: 'rule-order-bug',
            label: 'Bug: Rule Order Mistake',
            status: 'fault',
            badge: 'DROP SHADOWS ALLOW!',
            summary: 'Putting `DROP tcp any 443` at Line #1 followed by `ALLOW tcp 10.0.0.5 443` at Line #2 STILL blocks 10.0.0.5 because first-match wins top-down!',
            samjho: 'Firewall rule hamesha UPAR se NICHE padhta hai — agar Line #1 par DROP likh diya to niche Line #2 ka ALLOW kabhi check hi nahi hoga!',
            highlightNodes: ['fw'],
            brokenLinks: [{ from: 'fw', to: 'srv', label: 'Line #1 DROP Shadowed #2!' }],
          },
          {
            id: 'ctstate-allow',
            label: 'Stateful ESTABLISHED Flow',
            status: 'healthy',
            badge: 'CONNTRACK VERIFIED',
            summary: 'Permitting `ESTABLISHED,RELATED` automatically passes replies for approved outbound connections while dropping unsolicited inbound SYNs.',
            samjho: '`ESTABLISHED,RELATED` lagane se bahar se reply aa sakta hai, par bina permission naya inbound attack DROP hota hai.',
            highlightNodes: ['fw', 'srv'],
            activeLinks: [{ from: 'fw', to: 'srv', label: 'Conntrack: ESTABLISHED OK' }],
          },
        ],
        steps: [
          { title: 'TOP-DOWN RULE + CONNTRACK CHECK', subtitle: 'Kernel Netfilter evaluates conntrack state before table rules', detail: 'Packet enters PREROUTING -> routes to local INPUT -> matches ordered rules -> default policy (DROP).', samjho: 'Packet aate hi conntrack check karta hai: purana valid session hai to pass, warna rule list upar se niche check hoti hai.', from: 'c', to: 'r', linkLabel: 'Netfilter INPUT Hook', proto: 'NFT', tone: 'blue', size: '64 B' },
          { title: 'DEFAULT DENY DROPS LATERAL SCAN', subtitle: 'Host firewall blocks unauthorized internal WinRM/SSH sweep', detail: 'Stops worm/attacker pivoting laterally from compromised desktop across internal VLAN.', samjho: 'Host firewall on rakhne se ek laptop hack hone par bhi attacker doosre servers par SSH/SMB scan nahi kar paata!', from: 'r', to: 's', linkLabel: 'Block Lateral :445/:5985', proto: 'DROP', tone: 'green', size: '60 B' },
        ],
      }),
    ],
  },

  'networking-vol4-ch68': {
    chapterId: 'networking-vol4-ch68',
    scenarios: [
      buildScenario({
        id: 'net68-lateral',
        tabLabel: 'Topic 1: Lateral Movement (Pass-the-Hash, WinRM, SSH Pivot)',
        isImportant: true,
        matchKeywords: ['68.', 'lateral movement', 'pivoting', 'pass-the-hash', 'psexec', 'winrm'],
        kind: 'packet',
        acronym: 'LATERAL IR',
        fullName: 'Stopping Post-Compromise East-West Pivoting Across Subnets',
        osiLayer: 7,
        overview: 'Once one laptop falls to phishing, attackers pivot internally via SMB (445), WMI/RPC (135), RDP (3389), WinRM (5985/5986), or SOCKS SSH tunnels.',
        specs: [
          { label: 'PROTOCOLS', value: 'SMB 445, WinRM 5985, RDP 3389, SSH 22' },
          { label: 'TELEMETRY', value: 'Logon Type 3 (Network) + Zeek `smb_files.log` + Sysmon 3' },
          { label: 'CONTAINMENT', value: 'Host EDR isolate + disable AD account + krbtgt/hash reset' },
        ],
        nodes: NET_SOC_NODES,
        links: [
          { from: 'atk', to: 'fw' },
          { from: 'fw', to: 'srv' },
          { from: 'fw', to: 'siem', dashed: true },
        ],
        steps: [
          { title: 'WORKSTATION PIVOT -> SERVER (LOGON TYPE 3)', subtitle: 'Compromised PC authenticates via NTLM hash (Pass-the-Hash)', detail: 'Workstation initiating `C$`/`ADMIN$` SMB mounts to 15 peer PCs is NEVER normal office behavior.', samjho: 'Ek employee laptop se doosre laptops/servers par achanak SMB (`445`) ya WinRM (`5985`) connections niklein = Lateral Movement Alarm!', from: 'atk', to: 'srv', linkLabel: 'PtH SMB :445 + Type 3', attack: true, proto: 'PTH-SMB', tone: 'rose', size: '512 B' },
          { title: 'EDR HOST ISOLATION + KERBEROS REVOKE', subtitle: 'Quarantine endpoint network & reset compromised creds', detail: 'SOC isolates patient-zero host while keeping management channel to EDR open, blocking east-west spread immediately.', samjho: 'Containment gold rule: Machine isolate karo (band mat karo taaki RAM forensics bachi rahe!) aur AD tokens revoke karo.', from: 'fw', to: 'siem', linkLabel: 'Isolate Host -> Stop Pivot', proto: 'CONTAIN', tone: 'green', size: '256 B' },
        ],
      }),
    ],
  },
};
