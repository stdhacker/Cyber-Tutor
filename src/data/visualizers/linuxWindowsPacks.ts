import type { ChapterVisualizerPack } from '../../types/visualExplorer';
import { buildScenario, SYS_HOST_NODES } from './builders';

export const LINUX_WINDOWS_PACKS: Record<string, ChapterVisualizerPack> = {
  'linux-part0-q0': {
    chapterId: 'linux-part0-q0',
    scenarios: [
      buildScenario({
        id: 'lin-q0-shell',
        tabLabel: 'Topic 1: User -> Terminal -> Bash Shell -> Kernel -> Hardware',
        isImportant: true,
        kind: 'system',
        acronym: 'OS & SHELL',
        fullName: 'How Your Command Reaches the Linux Kernel',
        layerBadge: 'LINUX • Q0',
        overview: 'Terminal is the window, Shell (Bash) is the command translator, and Kernel talks to CPU/RAM/Disk hardware via system calls.',
        specs: [
          { label: 'TERMINAL', value: 'Black text window showing prompt (user@kali:~$)' },
          { label: 'SHELL (BASH)', value: 'Translates typed words into kernel syscalls' },
          { label: 'KERNEL', value: 'Core brain managing CPU, RAM, Permissions & Disk' },
        ],
        steps: [
          { title: 'USER TYPES IN TERMINAL -> BASH', subtitle: 'You type `whoami` or `ls` and press Enter', detail: 'Terminal sends keystrokes to the Bash Shell, which parses options and searches `$PATH`.', samjho: 'Terminal sirf ek screen window hai; asli translator Shell (Bash) hai jo command padhta hai!', from: 'u', to: 'k', linkLabel: 'Terminal -> Bash Parse', proto: 'BASH', tone: 'blue', size: '16 B' },
          { title: 'SYSCALL TO LINUX KERNEL -> DISK', subtitle: 'Kernel checks permissions & reads hardware/files', detail: 'Kernel executes syscall (open/read/execve) and returns output text back to terminal.', samjho: 'Kernel hardware ko control karta hai aur result wapas screen par dikha deta hai.', from: 'k', to: 'd', linkLabel: 'Syscall -> Return Result', proto: 'KERNEL', tone: 'green', size: '64 B' },
        ],
      }),
    ],
  },

  'linux-part0-q1': {
    chapterId: 'linux-part0-q1',
    scenarios: [
      buildScenario({
        id: 'lin-q1-tree',
        tabLabel: 'Topic 1: Single Tree (/) + Absolute vs Relative Path',
        isImportant: true,
        kind: 'system',
        acronym: 'FS TREE /',
        fullName: 'Linux Single Root Hierarchy (/) & Hidden Dotfiles',
        layerBadge: 'LINUX • Q1',
        overview: 'Linux has NO C:\\ or D:\\ drives — everything starts at `/` (root). Paths starting with `/` are Absolute; without `/` are Relative to `pwd`.',
        specs: [
          { label: 'ABSOLUTE', value: 'Starts with `/` (e.g. /home/kali/notes.txt)' },
          { label: 'RELATIVE', value: 'Starts from current folder (`cd logs` or `../`)' },
          { label: 'HIDDEN FILES', value: 'Names starting with `.` (`.bashrc` -> view with `ls -a`)' },
        ],
        steps: [
          { title: 'CHECK LOCATION (`pwd`)', subtitle: 'Know where you stand before typing relative paths', detail: '`pwd` prints exact branch in tree starting from `/`.', samjho: 'Windows mein C: aur D: hota hai; Linux mein sab kuch ek hi ped `/` se shuru hota hai. `pwd` aapka GPS hai!', from: 'u', to: 'k', linkLabel: 'pwd -> /home/kali', proto: 'PWD', tone: 'blue', size: '12 B' },
          { title: 'TRAVERSE `/home`, `/etc`, `/var/log`', subtitle: 'ls -la reveals permissions + hidden .files', detail: 'Adding `-a` prints dotfiles like `.ssh/` and `.bash_history`.', samjho: 'Dot `.` se shuru hone wali hidden files dekhne ke liye hamesha `ls -la` chalayein!', from: 'k', to: 'd', linkLabel: 'ls -la /var/log', proto: 'FHS', tone: 'green', size: '256 B' },
        ],
      }),
    ],
  },

  'linux-part0-q2': {
    chapterId: 'linux-part0-q2',
    scenarios: [
      buildScenario({
        id: 'lin-q2-fileops',
        tabLabel: 'Topic 1: touch / mkdir -p / cp -r / mv / rm Safety',
        isImportant: true,
        kind: 'system',
        acronym: 'FILE OPS',
        fullName: 'Create, Nested Folders, Copy, Rename/Move & Safe Delete',
        layerBadge: 'LINUX • Q2',
        overview: '`touch` creates files, `mkdir -p` creates nested dirs in 1 command, `mv` both moves AND renames, and `rm` skips Recycle Bin!',
        specs: [
          { label: 'NESTED DIR', value: 'mkdir -p case1/evidence/pcap' },
          { label: 'RENAME = MV', value: 'mv old.txt new.txt' },
          { label: 'NO TRASH!', value: 'rm deletes permanently — double-check path!' },
        ],
        steps: [
          { title: 'CREATE TREE + COPY (`mkdir -p`, `cp -r`)', subtitle: 'Folders need `-r` flag for recursive copy', detail: 'Without `-r`, `cp dir1 dir2` refuses to copy directories.', samjho: 'Folder copy karte waqt hamesha `-r` lagao (`cp -r`) aur nested folders ek baar mein banane ke liye `mkdir -p`!', from: 'u', to: 'k', linkLabel: 'mkdir -p && cp -r', proto: 'FILE-OP', tone: 'blue', size: '512 B' },
          { title: 'MOVE / RENAME (`mv`) & SAFE CHECK', subtitle: 'Linux has no Recycle Bin on `rm` in CLI', detail: 'Verify target with `ls` before `rm -rf`; prefer `rm -i` when learning.', samjho: 'Linux terminal mein `rm` karne par file Recycle Bin mein nahi jati, hamesha ke liye delete hoti hai — sambhal kar!', from: 'k', to: 'd', linkLabel: 'Verify Path Before rm', attack: true, proto: 'RM-SAFE', tone: 'amber', size: '64 B' },
        ],
      }),
    ],
  },

  'linux-part1-ch3': {
    chapterId: 'linux-part1-ch3',
    scenarios: [
      buildScenario({
        id: 'lin-boot-flow',
        tabLabel: 'Topic 1: UEFI -> GRUB2 -> Kernel -> systemd',
        isImportant: true,
        kind: 'system',
        acronym: 'LINUX BOOT',
        fullName: 'Linux Boot Sequence (Firmware -> Bootloader -> Kernel -> PID 1)',
        layerBadge: 'LINUX • BOOT',
        overview: 'Every Linux machine boots sequentially through Firmware (UEFI), GRUB2, vmlinuz + initramfs, and PID 1 systemd.',
        specs: [
          { label: 'STAGE 1', value: 'UEFI (/boot/efi) + Secure Boot' },
          { label: 'STAGE 2', value: 'GRUB2 (/boot/grub/grub.cfg)' },
          { label: 'STAGE 3', value: 'vmlinuz + initramfs -> PID 1 systemd' },
        ],
        nodes: SYS_HOST_NODES,
        steps: [
          { title: 'UEFI -> GRUB2', subtitle: 'Firmware loads signed EFI bootloader', detail: 'UEFI initializes hardware and launches GRUB2 menu from EFI System Partition.', samjho: 'Power on hote hi UEFI motherboard check karke GRUB2 menu kholta hai.', from: 'u', to: 'k', linkLabel: 'UEFI -> GRUB2', proto: 'GRUB', tone: 'blue', size: '512 B' },
          { title: 'KERNEL + INITRAMFS', subtitle: 'Loads vmlinuz and mounts temporary rootfs drivers', detail: 'Kernel unpacks initramfs in RAM to load disk/NVMe drivers and mount real `/` filesystem.', samjho: 'Kernel (`vmlinuz`) `initramfs` ki madad se disk driver load karke asli `/` drive mount karta hai.', from: 'k', to: 'd', linkLabel: 'Mount / (RootFS)', proto: 'KERNEL', tone: 'teal', size: '64 MB' },
          { title: 'SYSTEMD (PID 1) TARGETS', subtitle: 'Starts multi-user.target services & sshd', detail: 'Kernel spawns `/sbin/init` (systemd PID 1), starting networking, journald, and sshd.', samjho: 'Systemd (PID 1) sabhi services ka boss hai — yahi SSH, firewall aur network start karta hai!', from: 'k', to: 'd', linkLabel: 'PID 1 -> multi-user.target', proto: 'SYSTEMD', tone: 'green', size: 'PID 1' },
        ],
      }),
    ],
  },

  'linux-part2-ch9': {
    chapterId: 'linux-part2-ch9',
    scenarios: [
      buildScenario({
        id: 'lin-perms-rwx',
        tabLabel: 'Topic 1: rwx Octal (750 / 644) & Ownership',
        isImportant: true,
        kind: 'system',
        acronym: 'CHMOD',
        fullName: 'Linux User/Group/Other Permissions (r=4, w=2, x=1)',
        layerBadge: 'LINUX • PERMS',
        overview: 'Every inode stores Owner (u), Group (g), and Other (o) bits. Directories require `x` (execute) to `cd` into them.',
        specs: [
          { label: 'OCTAL VALUES', value: 'r = 4, w = 2, x = 1' },
          { label: '755 / 644', value: '755 Scripts/Dirs | 644 Regular Files' },
          { label: 'DIR TRAP', value: 'No `x` on dir = cannot `cd` even with `r`!' },
        ],
        steps: [
          { title: 'CHECK CREDENTIALS (UID / GID)', subtitle: 'Kernel checks process UID against file owner/group', detail: 'Kernel evaluates Owner first, then Group, then Other — first match wins.', samjho: 'Kernel pehle check karta hai: kya tum Owner ho? Nahi to Group? Nahi to Other!', from: 'u', to: 'k', linkLabel: 'Check UID=1000 vs Mode 640', proto: 'INODE', tone: 'blue', size: '128 B' },
          { title: 'APPLY BITMASK (r=4, w=2, x=1)', subtitle: 'chmod 750 -> rwxr-x--- (Other denied)', detail: 'Owner gets 7 (rwx), Group gets 5 (r-x), Other gets 0 (---).', samjho: '750 matlab Owner sab karega (4+2+1), Group sirf padh/chala sakta hai (4+1), baaki sab blocked (0)!', from: 'k', to: 'd', linkLabel: '750 -> rwxr-x---', proto: 'CHMOD', tone: 'green', size: '64 B' },
        ],
      }),
    ],
  },

  'linux-part2-ch10': {
    chapterId: 'linux-part2-ch10',
    scenarios: [
      buildScenario({
        id: 'lin-suid-risk',
        tabLabel: 'Topic 1: SUID Bit (4755) & PrivEsc Risk',
        isImportant: true,
        kind: 'system',
        acronym: 'SUID',
        fullName: 'SUID Execution (Effective UID=0) & SOC Hunting',
        layerBadge: 'LINUX • PRIVESC',
        overview: 'SUID (`chmod u+s` / `4755`) runs a binary with the file owner’s privileges (e.g. `passwd` runs as root). Unexpected SUID binaries = PrivEsc backdoor.',
        specs: [
          { label: 'SUID BIT', value: '4xxx (`rws` in owner execute slot)' },
          { label: 'HUNT CMD', value: 'find / -perm -4000 2>/dev/null' },
          { label: 'GTFOBINS', value: 'SUID on vim/find/python = instant root shell!' },
        ],
        steps: [
          { title: 'LOW-PRIV USER EXECUTES SUID BINARY', subtitle: 'UID=1000 launches root-owned SUID binary', detail: 'Kernel sets Effective UID (EUID) = 0 for that process.', samjho: 'SUID matlab normal user chalayega par file apne Malik (root) ki power lekar chalegi!', from: 'u', to: 'k', linkLabel: 'Exec SUID -> EUID=0', attack: true, proto: 'SUID', tone: 'rose', size: '4755' },
          { title: 'SOC AUDITD / FIND HUNT', subtitle: 'Detect rogue SUID binaries outside /usr/bin', detail: 'Defender audits `find / -perm -4000` and auditd execve logs to catch PrivEsc.', samjho: 'Agar `/tmp` ya kisi unusual binary par `s` bit dikhe to turant alert — ye privilege escalation backdoor ho sakta hai!', from: 'k', to: 'd', linkLabel: 'Auditd Alert: Rogue SUID', proto: 'AUDITD', tone: 'amber', size: '220 B' },
        ],
      }),
    ],
  },

  'linux-part1-ch8': {
    chapterId: 'linux-part1-ch8',
    scenarios: [
      buildScenario({
        id: 'lin8-grep-awk-sed',
        tabLabel: 'Topic 1: grep -> awk -> sort -u | uniq -c Triage Pipe',
        isImportant: true,
        kind: 'system',
        acronym: 'BREACH PIPE',
        fullName: 'Unix Log Triage Pipeline (grep | awk | sort | uniq -c)',
        layerBadge: 'LINUX • TRIAGE',
        overview: 'Turn 500,000 noisy log lines into the Top 10 attacking IPs in 2 seconds using pipes `|`, regex `grep -E`, column slicer `awk`, and `uniq -c`!',
        specs: [
          { label: 'FILTER ROWS', value: 'grep -i "Failed password" /var/log/auth.log' },
          { label: 'PICK COLUMN', value: 'awk \'{print $(NF-3)}\' extracts Attacker IP' },
          { label: 'COUNT & SORT', value: 'sort | uniq -c | sort -nr | head -10' },
        ],
        steps: [
          { title: 'STEP 1: `grep` FILTERS ATTACK LINES', subtitle: 'Reduces 500K lines -> 4,200 matching SSH failures', detail: 'Use `grep -E` for extended regex, `-i` case-insensitive, `-v` to invert/exclude benign noise.', samjho: '`grep` bheed mein se sirf failure ya error lines chhan kar aage bhejta hai.', from: 'u', to: 'k', linkLabel: 'grep -E "Failed|Invalid"', proto: 'GREP', tone: 'blue', size: '4,200 ln' },
          { title: 'STEP 2: `awk` SLICES IP COLUMN -> `uniq -c`', subtitle: 'Must run `sort` BEFORE `uniq -c`!', detail: '`uniq` only merges adjacent duplicates — skipping `sort` before `uniq -c` gives wrong counts!', samjho: 'INTERVIEW TRAP: `uniq -c` se pehle `sort` lagana zaroori hai, warna same IP ki ginti toot jayegi!', from: 'k', to: 'd', linkLabel: 'sort | uniq -c | head -10', proto: 'AWK+UNIQ', tone: 'green', size: 'Top 10 IPs' },
        ],
      }),
    ],
  },

  'windows-part0-q0': {
    chapterId: 'windows-part0-q0',
    scenarios: [
      buildScenario({
        id: 'win-q0-shells',
        tabLabel: 'Topic 1: GUI vs CMD vs PowerShell (Objects vs Text)',
        isImportant: true,
        kind: 'system',
        acronym: 'CMD vs PS',
        fullName: 'Windows Administration Trio: GUI, CMD, PowerShell',
        layerBadge: 'WINDOWS • Q0',
        overview: 'CMD passes plain text strings; PowerShell passes live .NET Objects (properties like `.Name`, `.Id`, `.CPU`), making SOC triage exact.',
        specs: [
          { label: 'CMD', value: 'Legacy text commands (ipconfig, dir, net user)' },
          { label: 'POWERSHELL', value: 'Verb-Noun cmdlets returning structured objects' },
          { label: 'ADMIN MODE', value: 'Required for Security logs, netsh, Services & HKLM' },
        ],
        steps: [
          { title: 'CMD TEXT VS POWERSHELL OBJECTS', subtitle: 'Get-Process | Where-Object CPU -gt 50', detail: 'PowerShell lets you filter by exact object property without fragile string slicing.', samjho: 'CMD sirf sadha text deta hai, jabki PowerShell tables/objects deta hai jisse filtering bilkul accurate hoti hai!', from: 'u', to: 'k', linkLabel: 'PowerShell Verb-Noun', proto: 'PS-OBJ', tone: 'blue', size: 'Object' },
          { title: 'UAC ELEVATION CHECK (`whoami /priv`)', subtitle: 'Standard shell vs Administrator privilege token', detail: 'Normal shell cannot read `Security` Event Log or modify HKLM firewall keys.', samjho: 'Security Event Log aur System Registry ke liye Administrator elevation zaroori hai.', from: 'k', to: 'd', linkLabel: 'Verify Elevation Token', proto: 'UAC-PRIV', tone: 'green', size: 'Token' },
        ],
      }),
    ],
  },

  'windows-part0-q1': {
    chapterId: 'windows-part0-q1',
    scenarios: [
      buildScenario({
        id: 'win-q1-arch',
        tabLabel: 'Topic 1: Critical Folders + NTFS ADS + Registry Hives',
        isImportant: true,
        kind: 'system',
        acronym: 'WIN ARCH',
        fullName: 'Windows Security Architecture: System32, %APPDATA%, NTFS & HKLM/HKCU',
        layerBadge: 'WINDOWS • Q1',
        overview: 'SOC analysts check `%TEMP%` & `%APPDATA%` (malware dropzones), `HKLM/HKCU Run` keys (persistence), and NTFS `$Zone.Identifier` ADS streams.',
        specs: [
          { label: 'DROPZONES', value: '%TEMP%, %APPDATA%, C:\\Users\\Public' },
          { label: 'PERSISTENCE', value: 'HKLM / HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run' },
          { label: 'NTFS ADS', value: 'Alternate Data Streams (`dir /R` reveals hidden payload/MoTW)' },
        ],
        steps: [
          { title: 'ENV VARS & MALWARE DROPZONES', subtitle: '%APPDATA% & C:\\Windows\\System32 vs SysWOW64', detail: 'Notice attackers drop fake binaries in `%APPDATA%` or masquerade names like `svchost.exe` outside System32!', samjho: 'Asli `svchost.exe` hamesha `C:\\Windows\\System32` mein rehta hai — agar `%TEMP%` ya `%APPDATA%` mein chale to Malware Alert!', from: 'u', to: 'k', linkLabel: 'Check Process Path', proto: 'PATH-SOC', tone: 'amber', size: 'NTFS' },
          { title: 'REGISTRY RUN KEYS & NTFS ADS', subtitle: 'HKLM (All Users) vs HKCU (Current User Persistence)', detail: 'Zone.Identifier Alternate Data Stream marks internet-downloaded files (`dir /R`).', samjho: 'Registry Windows ki settings/autostart database hai — persistence hunt mein `Run` keys aur `dir /R` zaroor check karein!', from: 'k', to: 'd', linkLabel: 'Audit HKLM\\...\\Run + ADS', proto: 'REGISTRY', tone: 'green', size: 'Hive' },
        ],
      }),
    ],
  },

  'windows-part0-q2': {
    chapterId: 'windows-part0-q2',
    scenarios: [
      buildScenario({
        id: 'win-q2-cmdnav',
        tabLabel: 'Topic 1: Drive Switch (`D:`), `cd /d`, `dir /a /s` & Paths',
        isImportant: true,
        kind: 'system',
        acronym: 'CMD NAV',
        fullName: 'Windows Drive Letters, Quotes for Spaces & Hidden System Files',
        layerBadge: 'WINDOWS • Q2',
        overview: 'In CMD, changing drive letters needs `cd /d D:\\Logs` (or typing `D:`), quotes `"Program Files"` protect spaces, and `dir /a /s /b` finds hidden malware files.',
        specs: [
          { label: 'SWITCH DRIVE', value: 'cd /d D:\\Cases  (plain `cd D:\\Cases` does NOT switch!)' },
          { label: 'FIND HIDDEN', value: 'dir /a:h /s /b  (hidden files across subfolders)' },
          { label: 'SPACES', value: 'Wrap paths in quotes: cd "C:\\Program Files"' },
        ],
        steps: [
          { title: 'CROSS-DRIVE JUMP (`cd /d`)', subtitle: 'CMD remembers separate current dirs per drive C: vs D:', detail: 'Adding `/d` changes both the active drive letter AND directory in one command.', samjho: 'CMD ki khaas aadat: C: se D: drive jaane ke liye sirf `cd D:\\folder` kaam nahi karta — `cd /d` lagao ya `D:` dabao!', from: 'u', to: 'k', linkLabel: 'cd /d D:\\Forensics', proto: 'CD-D', tone: 'blue', size: 'Path' },
          { title: 'REVEAL HIDDEN MALWARE (`dir /a`)', subtitle: 'dir /a /s lists Hidden (+h) & System (+s) files', detail: 'Plain `dir` hides `+h` files dropped by malware; `/a` displays all attributes cleanly.', samjho: 'Malware aksar file ko hidden (`+h`) bana deta hai — `dir /a` saari chhupi hui files turant dikha deta hai!', from: 'k', to: 'd', linkLabel: 'dir /a /b /s C:\\Users\\Public', proto: 'DIR-A', tone: 'green', size: 'Files' },
        ],
      }),
    ],
  },

  'windows-part1-ch13': {
    chapterId: 'windows-part1-ch13',
    scenarios: [
      buildScenario({
        id: 'win-ev-triage',
        tabLabel: 'Topic 1: 4624 / 4625 / 4688 / Sysmon 1 & 3',
        isImportant: true,
        kind: 'system',
        acronym: 'EVENT IDS',
        fullName: 'Windows Security & Sysmon Core Event Correlation',
        layerBadge: 'WINDOWS • SOC',
        overview: 'Correlating Failed Logons (4625) -> Success Logon (4624 Type 10/3) -> Process Creation (4688/Sysmon 1) -> Network (Sysmon 3).',
        specs: [
          { label: '4625 / 4624', value: 'Failed / Successful Logon (Type 2, 3, 10)' },
          { label: '4688 / SYSMON 1', value: 'Process Create (ParentImage + CommandLine)' },
          { label: 'SYSMON 3 / 11', value: 'Network Connection / File Create' },
        ],
        steps: [
          { title: 'BRUTE FORCE (4625) -> LOGON (4624)', subtitle: '50x Event 4625 followed by 4624 Logon Type 10 (RDP)', detail: 'Attacker guesses password over RDP, then succeeds with Logon Type 10.', samjho: 'Ek IP se lagatar `4625` (Fail) ke baad achanak `4624` (Success Type 10 RDP) dikhe = Brute-Force Compromise!', from: 'u', to: 'k', linkLabel: '50x 4625 -> 4624 Type 10', attack: true, proto: '4624/25', tone: 'rose', size: '1.1 KB' },
          { title: 'SUSPICIOUS CHILD PROCESS (SYSMON 1)', subtitle: 'winword.exe -> powershell.exe -enc ...', detail: 'Sysmon Event 1 logs ParentImage, full CommandLine, and SHA256 hash.', samjho: 'Sysmon Event 1 mein `ParentImage` dekh kar pata chalta hai ki Word ya Browser ne PowerShell kyon khola!', from: 'k', to: 'd', linkLabel: 'Sysmon 1 + Sysmon 3 -> SIEM', proto: 'SYSMON', tone: 'amber', size: '860 B' },
        ],
      }),
    ],
  },
};
