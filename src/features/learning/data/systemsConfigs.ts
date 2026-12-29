import type { TopicWidgetConfig } from '../../../types/learning';

export const SYSTEMS_CONFIGS: Record<string, TopicWidgetConfig> = {
  // ── LINUX & BASH (6 Topics) ──
  'sys-lin-ch2-syscall': {
    primitive: 'rule-funnel',
    mode: 'netfilter-hooks',
    hookPathChoices: [
      {
        id: 'read-file',
        label: 'App calls read() on /etc/passwd',
        chain: ['User Space (Ring 3)', 'glibc wrapper', 'syscall #0 (trap)', 'Kernel VFS (Ring 0)', 'Disk Buffer Return'],
        explanation: 'User processes cannot directly touch disk hardware. `read()` switches CPU to Kernel Mode (Ring 0), validates permissions, and copies safe bytes back.',
      },
      {
        id: 'root-drop',
        label: 'Non-root App opens /etc/shadow',
        chain: ['User Space (UID 1000)', 'glibc openat()', 'syscall #257', 'Kernel LSM / DAC Check', 'EACCES Denied -> Ring 3'],
        explanation: 'Even before touching disk blocks, Kernel VFS checks inode UID/GID + permissions (`0640 root:shadow`) and returns `-EACCES`.',
      },
    ],
    predictGate: {
      id: 'pg-lin-ch2-syscall',
      prompt: 'Why must a user-space browser ask the Linux Kernel via `syscall` instead of reading hardware sectors directly?',
      options: [
        'User Mode runs slower clocks than Kernel Mode',
        'Ring 3 cannot execute privileged I/O or enforce multi-user file ACLs directly — the kernel mediates every hardware request safely',
        'Disk drivers only understand HTTP',
        'User Space has no RAM access',
      ],
      correctIndex: 1,
      why: 'OS isolation guarantees one buggy or compromised user process cannot corrupt another user’s files or kernel memory.',
      conceptTag: 'linux-ring-syscall',
    },
  },

  'sys-lin-ch3-uefi': {
    primitive: 'split-compare',
    mode: 'defense-slot',
    leftTitle: 'Legacy BIOS + MBR Boot',
    rightTitle: 'Modern UEFI + GPT + Secure Boot',
    attackToggleLabel: 'Inject Unsigned Rootkit Bootloader',
    defenseToggleLabel: 'Enable UEFI Secure Boot Signature Check',
    normalExplanation: 'Power-on firmware initializes hardware, verifies partition layout, loads GRUB2 -> Linux `vmlinuz` kernel + `initramfs` -> PID 1 `systemd`.',
    attackExplanation: 'Unsigned Legacy MBR / unprotected GRUB allows Evil Maid tampering of Stage-1 boot sectors before OS auditing even starts!',
    defenseExplanation: 'UEFI Secure Boot validates cryptographic PK/KEK/db signatures on `shimx64.efi`, `grubx64.efi`, and signed kernel modules before boot.',
    defaultLeftGauges: [
      { label: 'Pre-OS Signature Trust', normalPct: 15, attackPct: 0, limitNote: 'Legacy MBR has no signature verification' },
      { label: 'UEFI Secure Boot Integrity', normalPct: 95, attackPct: 100, limitNote: 'Unsigned EFI binary rejected' },
    ],
    predictGate: {
      id: 'pg-lin-ch3-uefi',
      prompt: 'Which PID 1 user-space process does the Linux kernel start right after mounting root from `initramfs`?',
      options: ['GRUB2', 'systemd (/sbin/init)', 'bash', 'sshd'],
      correctIndex: 1,
      why: 'UEFI/GRUB loads kernel + initramfs; once root filesystem switches over, the kernel launches PID 1 (`/sbin/init` -> `systemd`) to start targets and services.',
      conceptTag: 'linux-boot-pid1',
    },
  },

  'sys-lin-ch9-chmod': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    rules: [
      { id: 'R1', action: 'ALLOW', proto: 'TCP', src: 'UID == Owner', dstPort: 'rw-', note: '1st Check: File Owner UID wins (even if Group denies!)' },
      { id: 'R2', action: 'DENY', proto: 'TCP', src: 'GID in Group', dstPort: '---', note: '2nd Check: Checked ONLY if UID != Owner' },
      { id: 'R3', action: 'ALLOW', proto: 'ANY', src: 'Other (World)', dstPort: 'r--', note: '3rd Check: Applies only if neither UID nor GID matched' },
    ],
    testPackets: [
      { label: 'Owner UID (matches R1)', pkt: { proto: 'TCP', src: 'UID == Owner', dstPort: 'rw-' } },
      { label: 'Group User (UID miss, GID hit)', pkt: { proto: 'TCP', src: 'GID in Group', dstPort: '---' } },
      { label: 'Random Local User (Other)', pkt: { proto: 'TCP', src: 'Other (World)', dstPort: 'r--' } },
    ],
    predictGate: {
      id: 'pg-lin-ch9-chmod',
      prompt: 'A file has permissions `004` (`----r--r--` or owner `---`, other `r--`) owned by `alice`. Can `alice` read it?',
      options: [
        'Yes — Linux falls back to Other `r--` automatically',
        'No — Linux evaluates ONLY the Owner class (`---`) because Alice’s UID matches, and stops immediately!',
        'Only after running chmod +x',
        'Only inside /tmp',
      ],
      correctIndex: 1,
      why: 'DAC matches most-specific identity class FIRST (`User -> Group -> Other`) and stops immediately without falling through!',
      conceptTag: 'linux-dac-eval',
    },
  },

  'sys-lin-ch10-acl': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    rules: [
      { id: 'A1', action: 'DENY', proto: 'ANY', src: 'ACL::Mask (r--)', dstPort: 'WRITE', note: 'POSIX Mask caps maximum effective rights for named users & groups!' },
      { id: 'A2', action: 'ALLOW', proto: 'ANY', src: 'user:soc (rw-)', dstPort: 'READ', note: 'Named user `soc` limited to effective `r--` because Mask blocks `w`' },
      { id: 'A3', action: 'ALLOW', proto: 'ANY', src: 'owner (rw-)', dstPort: 'WRITE', note: 'Owner class bypasses ACL mask' },
    ],
    testPackets: [
      { label: 'user:soc tries WRITE (Blocked by Mask)', pkt: { proto: 'TCP', src: 'ACL::Mask (r--)', dstPort: 'WRITE' } },
      { label: 'user:soc tries READ (Allowed)', pkt: { proto: 'TCP', src: 'user:soc (rw-)', dstPort: 'READ' } },
    ],
    predictGate: {
      id: 'pg-lin-ch10-acl',
      prompt: 'If `getfacl` shows `user:alice:rw-` and `mask::r--`, what is Alice’s `#effective:` permission?',
      options: ['rw- (full write)', 'r-- (read-only capped by mask)', '--- (zero)', 'rwx'],
      correctIndex: 1,
      why: 'POSIX ACL Mask acts as an upper-bound AND gate across named users, group class, and named groups (`effective = entry & mask`).',
      conceptTag: 'linux-acl-mask',
    },
  },

  'sys-lin-ch12-sig': {
    primitive: 'state-machine',
    mode: 'fsm',
    initialState: 'RUNNING (R)',
    states: [
      { id: 'RUNNING (R)', label: 'Running (R)', summary: 'Actively executing or runnable in scheduler queue.' },
      { id: 'SLEEPING (S)', label: 'Interruptible Sleep (S)', summary: 'Waiting on socket/timer/disk I/O cleanly.' },
      { id: 'STOPPED (T)', label: 'Stopped (T / SIGSTOP)', summary: 'Frozen in RAM (`Ctrl+Z`); resumes cleanly on `SIGCONT`.' },
      { id: 'EXITED (Clean)', label: 'Graceful Exit (SIGTERM 15)', summary: 'Caught `SIGTERM`, flushed logs, removed PID/lock files, closed DB.' },
      { id: 'KILLED (SIGKILL 9)', label: 'Hard Kernel Kill (-9)', summary: 'Kernel terminated process instantly — app skipped cleanup handlers!' },
    ],
    transitions: [
      { from: 'RUNNING (R)', event: 'Wait on I/O', to: 'SLEEPING (S)', reason: 'Most daemon workers stay in Sleeping `S` until packets/files arrive.' },
      { from: 'RUNNING (R)', event: 'Send SIGSTOP (19)', to: 'STOPPED (T)', reason: 'Pauses process without terminating it.' },
      { from: 'STOPPED (T)', event: 'Send SIGCONT (18)', to: 'RUNNING (R)', reason: 'Resumes paused job (`fg`/`bg`).' },
      { from: 'RUNNING (R)', event: 'Send SIGTERM (15)', to: 'EXITED (Clean)', reason: 'Polite shutdown: allows flush + clean close.' },
      { from: 'RUNNING (R)', event: 'Send SIGKILL (9)', to: 'KILLED (SIGKILL 9)', reason: 'Kernel cannot be ignored/caught — last resort if process hung.' },
    ],
    predictGate: {
      id: 'pg-lin-ch12-sig',
      prompt: 'Why should an admin send `SIGTERM (15)` BEFORE `SIGKILL (-9)` to a hung database service?',
      options: [
        'SIGTERM takes less RAM',
        'SIGTERM lets the process catch the signal, flush open buffers, and remove lock files; SIGKILL kills instantly via kernel and risks DB corruption',
        'SIGKILL restarts the app automatically',
        'SIGTERM requires no PID',
      ],
      correctIndex: 1,
      why: '`kill <pid>` sends SIGTERM (catchable clean shutdown). Only use `kill -9` when SIGTERM is ignored or stuck in hung loops.',
      conceptTag: 'linux-signals',
    },
  },

  'sys-lin-ch14-log': {
    primitive: 'event-lanes',
    mode: 'attribution-chain',
    lanes: ['sshd / sudo App', 'systemd-journald', '/var/log/auth.log (rsyslog)', 'SOC SIEM Collector'],
    records: [
      { id: 'l1', lane: 'sshd / sudo App', time: '02:14:01Z', summary: 'Failed password for invalid user admin from 45.12.9.8', correlationKey: 'ssh-fail', fields: { process: 'sshd[1842]', src: '45.12.9.8', uid: 'invalid' }, suspicious: true },
      { id: 'l2', lane: 'systemd-journald', time: '02:14:01Z', summary: 'Structured journal entry written to /run/log/journal', correlationKey: 'ssh-fail', fields: { _UID: '0', PRIORITY: '4', SYSLOG_FACILITY: '4 (auth)' }, suspicious: true },
      { id: 'l3', lane: '/var/log/auth.log (rsyslog)', time: '02:14:01Z', summary: 'auth,authpriv.* rule persists flat log line to disk', correlationKey: 'ssh-fail', fields: { facility: 'authpriv', file: '/var/log/auth.log' }, suspicious: true },
      { id: 'l4', lane: 'SOC SIEM Collector', time: '02:14:03Z', summary: 'TLS Syslog / Wazuh Agent ships event off-box', correlationKey: 'ssh-fail', fields: { immutable: 'Remote Copy Preserved Even If Disk Wiped' }, suspicious: true },
    ],
    predictGate: {
      id: 'pg-lin-ch14-log',
      prompt: 'An attacker runs `rm -f /var/log/auth.log` after SSH login. Which two forensic sources often STILL keep the evidence?',
      options: [
        'Nothing — deleting text files wipes all history',
        'In-memory/binary `systemd-journald` store + off-box remote SIEM/syslog collector',
        '/etc/passwd file',
        'Swap partition only',
      ],
      correctIndex: 1,
      why: 'Centralized off-box log shipping (SIEM/Syslog TLS) + binary `journalctl` records protect visibility even when attackers tamper with `/var/log/*`.',
      conceptTag: 'linux-log-pipeline',
    },
  },

  // ── WINDOWS & ACTIVE DIRECTORY (3 Topics) ──
  'sys-win-ch8-ntfs': {
    primitive: 'rule-funnel',
    mode: 'acl-reorder',
    rules: [
      { id: 'W1', action: 'DENY', proto: 'ANY', src: 'Explicit DENY', dstPort: 'Folder', note: '1st Precedence: Explicit Deny ALWAYS overrides any Allow!' },
      { id: 'W2', action: 'ALLOW', proto: 'ANY', src: 'Explicit ALLOW', dstPort: 'Folder', note: '2nd Precedence: Explicit Allow beats inherited denies.' },
      { id: 'W3', action: 'DENY', proto: 'ANY', src: 'Inherited DENY', dstPort: 'Subdir', note: '3rd Precedence: Parent folder Deny inherited.' },
      { id: 'W4', action: 'ALLOW', proto: 'ANY', src: 'Inherited ALLOW', dstPort: 'Subdir', note: '4th Precedence: Parent Allow.' },
    ],
    testPackets: [
      { label: 'Explicit DENY + Explicit ALLOW', pkt: { proto: 'TCP', src: 'Explicit DENY', dstPort: 'Folder' } },
      { label: 'Explicit ALLOW over Inherited DENY', pkt: { proto: 'TCP', src: 'Explicit ALLOW', dstPort: 'Folder' } },
    ],
    predictGate: {
      id: 'pg-win-ch8-ntfs',
      prompt: 'Bob belongs to `Finance` (Explicit Allow Read) AND `Contractors` (Explicit Deny All) on `Q4.xlsx`. What happens when Bob opens `Q4.xlsx`?',
      options: [
        'Allowed because Finance was added first',
        'DENIED — Explicit Deny takes highest precedence over Explicit Allow in Windows NTFS DACLs',
        'Read-only allowed',
        'Prompts for UAC elevation',
      ],
      correctIndex: 1,
      why: 'Windows NTFS AccessCheck evaluates ACE precedence strictly: Explicit Deny -> Explicit Allow -> Inherited Deny -> Inherited Allow -> Implicit Deny.',
      conceptTag: 'windows-ntfs-precedence',
    },
  },

  'sys-win-ch9-kerb': {
    primitive: 'sequence-ladder',
    actors: ['Workstation', 'KDC / Domain Ctrl (Port 88)', 'File Server (CIFS/SMB)'],
    supportsDrop: true,
    supportsObserverToggle: true,
    messages: [
      {
        stepNo: 1,
        from: 'Workstation',
        to: 'KDC / Domain Ctrl (Port 88)',
        label: '1. AS-REQ (Timestamp encrypted w/ NT Hash)',
        detail: 'User proves password knowledge offline via encrypted timestamp -> requests Ticket Granting Ticket.',
        insight: 'If Pre-Auth disabled (`AS-REP Roasting`), attacker can crack offline hashes without a password!',
        tone: 'blue',
        actorStates: { Workstation: 'LOGON_INIT', 'KDC / Domain Ctrl (Port 88)': 'VERIFY_HASH' },
        observerView: 'TCP Port 88 AS-REQ binary ASN.1 blob (user realm visible, secret timestamp encrypted)',
      },
      {
        stepNo: 2,
        from: 'KDC / Domain Ctrl (Port 88)',
        to: 'Workstation',
        label: '2. AS-REP (TGT encrypted with `krbtgt` key)',
        detail: 'KDC returns Ticket Granting Ticket (EID 4768) valid for 10 hrs.',
        insight: 'Compromising `krbtgt` hash lets attackers mint offline Golden Tickets!',
        tone: 'green',
        actorStates: { Workstation: 'TGT_CACHED', 'KDC / Domain Ctrl (Port 88)': 'TGT_ISSUED' },
        observerView: 'AS-REP Ticket (ciphertext encrypted to krbtgt)',
      },
      {
        stepNo: 3,
        from: 'Workstation',
        to: 'KDC / Domain Ctrl (Port 88)',
        label: '3. TGS-REQ (Present TGT + SPN `cifs/files01`)',
        detail: 'Requests Service Ticket for target SPN (`EID 4769`).',
        insight: 'Kerberoasting requests TGS for high-priv SPNs (like SQL svc) with weak RC4 passwords and cracks offline.',
        tone: 'amber',
        droppable: true,
        dropOutcome: 'Blocked/Failed TGS-REQ (`EID 4769` status code 0x7 = SPN unknown or clock skew > 5 min).',
        observerView: 'TGS-REQ requesting SPN cifs/files01',
      },
      {
        stepNo: 4,
        from: 'Workstation',
        to: 'File Server (CIFS/SMB)',
        label: '4. AP-REQ (Service Ticket -> EID 4624 Logon)',
        detail: 'File server decrypts TGS using its own machine secret without contacting DC live — mounts SMB share!',
        insight: 'Notice Kerberos verifies SPN hostname; hitting `\\\\10.0.1.5` IP silently downgrades to NTLM!',
        tone: 'teal',
        actorStates: { Workstation: 'AUTHENTICATED', 'File Server (CIFS/SMB)': 'SHARE_MOUNTED' },
        observerView: 'SMB2 Negotiate + SessionSetup SPNEGO Kerberos AP-REQ blob',
      },
    ],
    predictGate: {
      id: 'pg-win-ch9-kerb',
      prompt: 'Which Windows Security Event ID records a Kerberos Service Ticket (TGS) request — key signal for detecting Kerberoasting?',
      options: ['4625 (Failed Logon)', '4769 (Kerberos Service Ticket Operations)', '4720 (User Created)', '1102 (Log Cleared)'],
      correctIndex: 1,
      why: 'EID 4769 logs every TGS request. Hunting RC4 (`0x17`) encryption downgrades against service accounts reveals Kerberoasting.',
      conceptTag: 'windows-kerberos-eid',
    },
  },

  'sys-win-ch16-sysmon': {
    primitive: 'event-lanes',
    mode: 'zeek-uid',
    lanes: ['EID 1 · ProcessCreate', 'EID 3 · NetworkConnect', 'EID 11 · FileCreate', 'EID 22 · DNSQuery'],
    records: [
      { id: 's1', lane: 'EID 1 · ProcessCreate', time: '04:11:02Z', summary: 'Parent: WINWORD.EXE -> Image: powershell.exe -enc ...', correlationKey: '{guid-991a}', fields: { ProcessGuid: '{guid-991a}', ParentImage: 'WINWORD.EXE', User: 'CORP\\rohit' }, suspicious: true },
      { id: 's2', lane: 'EID 22 · DNSQuery', time: '04:11:03Z', summary: 'powershell.exe queried stage2.evil-c2.example', correlationKey: '{guid-991a}', fields: { ProcessGuid: '{guid-991a}', QueryName: 'stage2.evil-c2.example' }, suspicious: true },
      { id: 's3', lane: 'EID 3 · NetworkConnect', time: '04:11:03Z', summary: 'powershell.exe -> 185.91.10.22:443', correlationKey: '{guid-991a}', fields: { ProcessGuid: '{guid-991a}', DstIp: '185.91.10.22', DstPort: '443' }, suspicious: true },
      { id: 's4', lane: 'EID 11 · FileCreate', time: '04:11:04Z', summary: 'Dropped C:\\Users\\Public\\updater.dll', correlationKey: '{guid-991a}', fields: { ProcessGuid: '{guid-991a}', TargetFilename: 'C:\\Users\\Public\\updater.dll' }, suspicious: true },
      { id: 's5', lane: 'EID 1 · ProcessCreate', time: '04:10:00Z', summary: 'Parent: explorer.exe -> Image: chrome.exe', correlationKey: '{guid-benign}', fields: { ProcessGuid: '{guid-benign}', User: 'CORP\\rohit' } },
    ],
    predictGate: {
      id: 'pg-win-ch16-sysmon',
      prompt: 'Why is Sysmon `ProcessGuid` MUCH safer than `ProcessId (PID)` when pivoting across EID 1, 3, 11, and 22?',
      options: [
        'PIDs are hexadecimal',
        'Windows reuses numerical PIDs after processes exit, whereas `ProcessGuid` stays globally unique across time',
        'ProcessGuid encrypts command lines',
        'Sysmon hides PIDs',
      ],
      correctIndex: 1,
      why: 'Clicking one `ProcessGuid` links parent execution, DNS lookup, C2 socket, and dropped payload unambiguously without PID reuse collisions.',
      conceptTag: 'sysmon-process-guid',
    },
  },

  // ── C PROGRAMMING (2 Topics) ──
  'sys-c-p7-ptr': {
    primitive: 'byte-map',
    mode: 'header-dissector',
    fields: [
      { id: 'var-x', name: 'int x = 42', bitsOrBytes: '4 B (@0x7ffd10)', value: '42 (0x0000002a)', role: 'Actual integer value stored inside Stack slot 0x7ffd10', hexSample: '00 00 00 2a', layer: 'L7', securityNote: '`&x` evaluates to memory address `0x7ffd10`' },
      { id: 'ptr-p', name: 'int *p = &x', bitsOrBytes: '8 B (@0x7ffd18)', value: '0x7ffd10', role: 'Pointer variable storing the ADDRESS of `x` (64-bit)', hexSample: '00 00 7f fd 10', layer: 'L4', securityNote: 'Never dereference uninitialized or NULL (`0x0`) pointers!' },
      { id: 'deref', name: '*p = 99', bitsOrBytes: 'Write @ *p', value: 'x mutates -> 99', role: 'Dereference follows `p` (0x7ffd10) and writes 99 directly into `x`', hexSample: '00 00 00 63', layer: 'L3', securityNote: 'Dangling pointer after `free()` causes Use-After-Free memory corruption' },
      { id: 'arr-p', name: '*(p + 1)', bitsOrBytes: '+4 bytes', value: 'Next int slot', role: 'Pointer arithmetic scales by `sizeof(int)` = +4 bytes per `+1`', hexSample: '0x7ffd14', layer: 'L2', securityNote: 'Off-by-one beyond array length triggers Buffer Over-read/Overflow' },
    ],
    predictGate: {
      id: 'pg-c-p7-ptr',
      prompt: 'If `int *p = &arr[0]` on a 64-bit system (`sizeof(int) == 4`), what byte address does `p + 2` point to?',
      options: ['p + 2 bytes', 'p + 8 bytes (`2 * sizeof(int)`)', 'p + 16 bytes', '2'],
      correctIndex: 1,
      why: 'C pointer arithmetic automatically multiplies offsets by `sizeof(pointed_type)`: `p + 2` advances by `2 * 4 = 8` bytes!',
      conceptTag: 'c-pointer-math',
    },
  },

  'sys-c-p8-heap': {
    primitive: 'split-compare',
    mode: 'defense-slot',
    leftTitle: 'Broken Heap Usage (Leak / Use-After-Free)',
    rightTitle: 'Safe Ownership Lifecycle (`malloc` + `free` + `= NULL`)',
    attackToggleLabel: 'Trigger Missing free() / Use-After-Free',
    defenseToggleLabel: 'Apply Clean `free(p); p = NULL;` Pattern',
    normalExplanation: 'Stack variables clean up automatically on return; Heap blocks allocated by `malloc()`/`calloc()` persist until explicit `free()`.',
    attackExplanation: 'Returning without `free()` leaks RAM on every call; dereferencing `p` AFTER `free(p)` corrupts heap metadata (classic UAF exploit!).',
    defenseExplanation: 'Check `if (!p) return;` after `malloc()`, pair every allocation with one `free(p)`, and immediately set `p = NULL` to block dangling UAF.',
    defaultLeftGauges: [
      { label: 'Unfreed Heap Leak Risk', normalPct: 10, attackPct: 92, limitNote: 'Allocated blocks lost on loop/return' },
      { label: 'Dangling Pointer Safety', normalPct: 95, attackPct: 5, limitNote: 'Set p = NULL right after free(p)' },
    ],
    predictGate: {
      id: 'pg-c-p8-heap',
      prompt: 'Why should good C code ALWAYS set `ptr = NULL;` right after calling `free(ptr)`?',
      options: [
        'It doubles RAM speed',
        'It converts a dangerous Dangling Pointer (Use-After-Free risk) into a predictable NULL check, preventing double-free/UAF exploits',
        'free() refuses to run without NULL',
        'Compiler requires it',
      ],
      correctIndex: 1,
      why: 'Calling `free(NULL)` is a harmless no-op in C, whereas calling `free()` twice or reading freed heap chunks triggers exploitable memory corruption.',
      conceptTag: 'c-uaf-null',
    },
  },
};
