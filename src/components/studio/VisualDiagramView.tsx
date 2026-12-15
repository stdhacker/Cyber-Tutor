import { Brain, ChevronDown, ChevronUp, Layers, Lightbulb } from 'lucide-react';
import { useState } from 'react';
import type { VisualDiagramTopic } from '../../data/visualDiagrams';

interface VisualDiagramViewProps {
  topic: VisualDiagramTopic;
}

function SvgFrame({
  title,
  accent = '#67e8f9',
  height = 300,
  children,
}: {
  title: string;
  accent?: string;
  height?: number;
  children: React.ReactNode;
}) {
  return (
    <svg viewBox={`0 0 820 ${height}`} className="w-full h-auto">
      <rect width="820" height={height} rx="14" fill="#050914" />
      <text x="24" y="28" fill={accent} fontSize="13" fontWeight="700" fontFamily="monospace">
        {title}
      </text>
      {children}
    </svg>
  );
}

function renderSvgDrawing(id: string) {
  switch (id) {
    case 'net-topologies-planes':
      return (
        <SvgFrame title="NETWORK TOPOLOGIES (STAR / MESH / BUS) & CLIENT-SERVER" accent="#38bdf8" height={310}>
          {/* Star */}
          <rect x="24" y="48" width="245" height="165" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="146" y="70" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">STAR TOPOLOGY (Modern LAN)</text>
          <circle cx="146" cy="132" r="20" fill="#172554" stroke="#38bdf8" strokeWidth="2" />
          <text x="146" y="136" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Switch</text>
          {[[76, 98], [216, 98], [76, 174], [216, 174]].map(([x, y], i) => (
            <g key={i}>
              <line x1="146" y1="132" x2={x} y2={y} stroke="#34d399" strokeWidth="1.8" />
              <circle cx={x} cy={y} r="12" fill="#064e3b" stroke="#34d399" />
              <text x={x} y={y + 4} textAnchor="middle" fill="#fff" fontSize="9">PC{i + 1}</text>
            </g>
          ))}
          {/* Mesh */}
          <rect x="287" y="48" width="245" height="165" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
          <text x="410" y="70" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">FULL MESH (High Redundancy)</text>
          <polygon points="410,92 340,174 480,174" fill="none" stroke="#fbbf24" strokeWidth="1.8" />
          <line x1="410" y1="92" x2="410" y2="174" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 3" />
          {[[410, 92, 'R1'], [340, 174, 'R2'], [480, 174, 'R3']].map(([x, y, lbl]) => (
            <g key={String(lbl)}>
              <circle cx={Number(x)} cy={Number(y)} r="15" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
              <text x={Number(x)} y={Number(y) + 4} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">{lbl}</text>
            </g>
          ))}
          {/* Client-Server + Planes */}
          <rect x="550" y="48" width="245" height="165" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.8" />
          <text x="672" y="70" textAnchor="middle" fill="#c4b5fd" fontSize="12" fontWeight="700">CLIENT &lt;-&gt; SERVER MODEL</text>
          <rect x="568" y="92" width="84" height="50" rx="8" fill="#1e1b4b" stroke="#38bdf8" />
          <text x="610" y="121" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">Client</text>
          <rect x="692" y="92" width="84" height="50" rx="8" fill="#172554" stroke="#fbbf24" />
          <text x="734" y="121" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="700">Server</text>
          <line x1="652" y1="108" x2="690" y2="108" stroke="#34d399" strokeWidth="2" />
          <line x1="690" y1="126" x2="652" y2="126" stroke="#fbbf24" strokeWidth="2" />
          <text x="672" y="170" textAnchor="middle" fill="#cbd5e1" fontSize="10">Requests Service / Replies Data</text>
          {/* Planes bottom */}
          <rect x="24" y="228" width="771" height="62" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="44" y="253" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="monospace">
            CONTROL PLANE (Routing Brain: OSPF/BGP/STP decides path)  |  DATA PLANE (Hardware forwards packets fast!)
          </text>
          <text x="44" y="275" fill="#cbd5e1" fontSize="11">
            Bus = Shared Wire (1 break kills whole LAN!) • Hybrid = Real Enterprise (Star access + Mesh core)
          </text>
        </SvgFrame>
      );

    case 'net-datacomm-duplex':
      return (
        <SvgFrame title="5 ELEMENTS OF DATA COMMUNICATION & TRANSMISSION MODES (DUPLEX)" accent="#34d399" height={310}>
          {/* Top 5 elements */}
          {[
            ['1. Sender', 'Laptop / App', '#38bdf8', 24],
            ['2. Message', 'Data Bits / Text', '#34d399', 180],
            ['3. Medium', 'Cat6 / Fiber / Wi-Fi', '#fbbf24', 336],
            ['4. Protocol', 'TCP/IP Rules', '#a78bfa', 492],
            ['5. Receiver', 'Server / Browser', '#fb7185', 648],
          ].map(([t, s, color, x]) => (
            <g key={String(t)}>
              <rect x={Number(x)} y="48" width="144" height="72" rx="9" fill="#0f172a" stroke={String(color)} strokeWidth="1.8" />
              <text x={Number(x) + 72} y="78" textAnchor="middle" fill={String(color)} fontSize="12" fontWeight="700">{t}</text>
              <text x={Number(x) + 72} y="100" textAnchor="middle" fill="#cbd5e1" fontSize="10">{s}</text>
            </g>
          ))}
          {/* Duplex modes */}
          <rect x="24" y="140" width="246" height="145" rx="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.6" />
          <text x="147" y="164" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="700">1. SIMPLEX (One-Way Only)</text>
          <text x="147" y="196" textAnchor="middle" fill="#38bdf8" fontSize="14" fontFamily="monospace">[TX] --------&gt; [RX]</text>
          <text x="147" y="232" textAnchor="middle" fill="#94a3b8" fontSize="11">Keyboard -&gt; PC, TV Broadcast</text>

          <rect x="287" y="140" width="246" height="145" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.6" />
          <text x="410" y="164" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">2. HALF-DUPLEX (One at a Time)</text>
          <text x="410" y="196" textAnchor="middle" fill="#fde68a" fontSize="14" fontFamily="monospace">[A] &lt;-- Turn --&gt; [B]</text>
          <text x="410" y="232" textAnchor="middle" fill="#cbd5e1" fontSize="11">Walkie-Talkie, Old Hub, Wi-Fi</text>

          <rect x="550" y="140" width="246" height="145" rx="10" fill="#064e3b" stroke="#34d399" strokeWidth="1.8" />
          <text x="673" y="164" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700">3. FULL-DUPLEX (Simultaneous!)</text>
          <text x="673" y="196" textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace">[A] ====Both====&gt; [B]</text>
          <text x="673" y="232" textAnchor="middle" fill="#a7f3d0" fontSize="11">Phone Call, Modern Ethernet Switch</text>
        </SvgFrame>
      );

    case 'net-cables-signals':
      return (
        <SvgFrame title="COPPER (UTP/RJ45) vs FIBER OPTIC + BANDWIDTH (HZ/BPS) vs LATENCY" accent="#fbbf24" height={300}>
          <rect x="26" y="48" width="375" height="150" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="213" y="72" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">TWISTED-PAIR COPPER (Cat5e / Cat6a)</text>
          <text x="44" y="100" fill="#cbd5e1" fontSize="11">• Electrical signals (max 100m distance)</text>
          <text x="44" y="122" fill="#cbd5e1" fontSize="11">• Twisting cancels Crosstalk / EMI noise</text>
          <text x="44" y="144" fill="#6ee7b7" fontSize="11">• PoE (802.3af/at/bt) sends Power + Data to APs</text>
          <text x="44" y="166" fill="#7dd3fc" fontSize="11">• Connectors: RJ45 (T568A / T568B pairs)</text>

          <rect x="418" y="48" width="375" height="150" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="605" y="72" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">FIBER OPTIC CABLE (SMF / MMF)</text>
          <text x="436" y="100" fill="#cbd5e1" fontSize="11">• Pulses of Light (Laser / LED inside glass)</text>
          <text x="436" y="122" fill="#6ee7b7" fontSize="11">• Immune to EMI + spans kms (ISP / Core)</text>
          <text x="436" y="144" fill="#fde68a" fontSize="11">• Single-Mode (Yellow, km) vs Multi-Mode (Aqua)</text>
          <text x="436" y="166" fill="#cbd5e1" fontSize="11">• Connectors: LC / SC / MPO</text>

          <rect x="26" y="214" width="767" height="68" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="46" y="242" fill="#34d399" fontSize="12" fontWeight="700" fontFamily="monospace">
            BANDWIDTH = Pipe Capacity (Mbps) | THROUGHPUT = Actual Delivered Speed | LATENCY = Delay (ms) | JITTER = Delay Variation
          </text>
          <text x="46" y="264" fill="#94a3b8" fontSize="11">Tip: Voice/Video calls hate Jitter &amp; Packet Loss far more than slightly lower Mbps!</text>
        </SvgFrame>
      );

    case 'net-ethernet-switch':
      return (
        <SvgFrame title="ETHERNET II FRAME HEADER & SMART SWITCH MAC LEARNING TABLE" accent="#38bdf8" height={310}>
          <text x="26" y="54" fill="#cbd5e1" fontSize="11" fontWeight="700">ETHERNET II FRAME ON WIRE:</text>
          {[
            ['Preamble+SFD', '8B Sync', '#64748b', 26, 108],
            ['Dst MAC', '6 Bytes', '#fb7185', 138, 118],
            ['Src MAC', '6 Bytes', '#38bdf8', 260, 118],
            ['EtherType', '0x0800 IP', '#fbbf24', 382, 104],
            ['Payload (MTU)', '46–1500B Data', '#34d399', 490, 200],
            ['FCS', '4B CRC', '#a78bfa', 694, 98],
          ].map(([name, sz, color, x, w]) => (
            <g key={String(name)}>
              <rect x={Number(x)} y="64" width={Number(w)} height="54" rx="6" fill="#0f172a" stroke={String(color)} strokeWidth="1.8" />
              <text x={Number(x) + Number(w) / 2} y="87" textAnchor="middle" fill={String(color)} fontSize="11" fontWeight="700">{name}</text>
              <text x={Number(x) + Number(w) / 2} y="106" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">{sz}</text>
            </g>
          ))}
          <rect x="26" y="138" width="766" height="150" rx="10" fill="#0b1324" stroke="#34d399" strokeWidth="1.8" />
          <text x="46" y="164" fill="#34d399" fontSize="12" fontWeight="700">HOW A SWITCH LEARNS &amp; FORWARDS (CAM / MAC TABLE):</text>
          <text x="46" y="190" fill="#38bdf8" fontSize="11" fontFamily="monospace">1. LEARN  : Port 1 receives frame from Src AA:11 -&gt; Records [AA:11 = Port 1]</text>
          <text x="46" y="214" fill="#fbbf24" fontSize="11" fontFamily="monospace">2. UNKNOWN: Dst BB:22 not in table -&gt; FLOODS out all ports except Port 1</text>
          <text x="46" y="238" fill="#6ee7b7" fontSize="11" fontFamily="monospace">3. KNOWN  : BB:22 replies on Port 4 -&gt; Switch forwards UNICAST Port 1 &lt;-&gt; Port 4 only!</text>
          <text x="46" y="264" fill="#fda4af" fontSize="11" fontFamily="monospace">4. SECURITY: Hub = 1 shared collision domain | Switch = 1 collision domain PER PORT!</text>
        </SvgFrame>
      );

    case 'net-vlan-stp-lacp':
      return (
        <SvgFrame title="802.1Q VLAN TRUNK TAGGING, STP LOOP GUARD & LACP ETHERCHANNEL" accent="#a78bfa" height={300}>
          <rect x="26" y="50" width="375" height="145" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="213" y="75" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">VLAN ACCESS vs 802.1Q TRUNK</text>
          <text x="44" y="102" fill="#6ee7b7" fontSize="11">• Access Port: PCs (1 VLAN only, NO tag)</text>
          <text x="44" y="126" fill="#fde68a" fontSize="11">• Trunk Port: Switch&lt;-&gt;Switch (carries all VLANs)</text>
          <text x="44" y="150" fill="#cbd5e1" fontSize="11" fontFamily="monospace">[SrcMAC|DstMAC|0x8100 VLAN=10|Data]</text>
          <text x="44" y="174" fill="#fda4af" fontSize="10">Router-on-a-Stick / SVI routes between VLAN 10 &amp; 20!</text>

          <rect x="418" y="50" width="375" height="145" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="605" y="75" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">SPANNING TREE (STP) &amp; LACP (802.3ad)</text>
          <text x="436" y="102" fill="#cbd5e1" fontSize="11">• STP blocks redundant L2 loops -&gt; prevents Broadcast Storm</text>
          <text x="436" y="126" fill="#6ee7b7" fontSize="11">• Root Bridge = Lowest Bridge ID (Priority + MAC)</text>
          <text x="436" y="150" fill="#7dd3fc" fontSize="11">• LACP bundles 2–8 ports into ONE fast logical link</text>
          <text x="436" y="174" fill="#cbd5e1" fontSize="10">Speed + Failover without triggering STP block!</text>

          <rect x="26" y="212" width="767" height="66" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="46" y="250" fill="#c4b5fd" fontSize="12" fontWeight="700" fontFamily="monospace">
            SECURITY TRAP: Never leave unused ports on Trunk mode or Native VLAN 1 — prevents Double-Tag VLAN Hopping!
          </text>
        </SvgFrame>
      );

    case 'net-ipv6-eui64':
      return (
        <SvgFrame title="IPv6 128-BIT HEX FORMAT, :: COMPRESSION & EUI-64 LINK-LOCAL" accent="#38bdf8" height={300}>
          <rect x="26" y="52" width="767" height="76" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="44" y="78" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="monospace">
            [ 48-bit Global Routing Prefix ] + [ 16-bit Subnet ID ]  ||  [ 64-bit Interface ID (Host) ]
          </text>
          <text x="44" y="106" fill="#7dd3fc" fontSize="12" fontFamily="monospace">
            2001:0db8:0000:0000:0000:ff00:0042:8329  ==&gt;  2001:db8::ff00:42:8329  (:: used ONCE max!)
          </text>
          <rect x="26" y="146" width="375" height="130" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
          <text x="213" y="172" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">EUI-64 (48-bit MAC -&gt; 64-bit ID)</text>
          <text x="44" y="198" fill="#cbd5e1" fontSize="11" fontFamily="monospace">1. Split MAC: aa:bb:cc | 11:22:33</text>
          <text x="44" y="220" fill="#fde68a" fontSize="11" fontFamily="monospace">2. Insert FFFE: aabb:ccff:fe11:2233</text>
          <text x="44" y="242" fill="#6ee7b7" fontSize="11" fontFamily="monospace">3. Flip 7th bit (aa -&gt; a8): fe80::a8bb:...</text>

          <rect x="418" y="146" width="375" height="130" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.8" />
          <text x="605" y="172" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">SLAAC &amp; NDP (No Broadcast / No ARP!)</text>
          <text x="436" y="198" fill="#cbd5e1" fontSize="11">• fe80::/10 = Automatic Link-Local on every NIC</text>
          <text x="436" y="220" fill="#cbd5e1" fontSize="11">• NDP uses ICMPv6 RS/RA + NS/NA instead of ARP</text>
          <text x="436" y="242" fill="#fde68a" fontSize="11">• ::1 = Loopback | ff02::1 = All Nodes Multicast</text>
        </SvgFrame>
      );

    case 'net-mtu-frag':
      return (
        <SvgFrame title="MTU (1500B), MSS (1460B) & IPv4 8-BYTE FRAGMENTATION OFFSETS" accent="#fbbf24" height={300}>
          <rect x="26" y="54" width="767" height="72" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
          <text x="410" y="82" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="700" fontFamily="monospace">
            MTU 1500B  =  [20B IPv4 Header] + [20B TCP Header] + [1460B TCP MSS Data]
          </text>
          <text x="410" y="106" textAnchor="middle" fill="#cbd5e1" fontSize="11">
            Add GRE/IPsec/VXLAN Tunnel Header (+50B) -&gt; Lower MSS (~1380B) or packets fragment/drop (PMTUD blackhole)!
          </text>
          <rect x="26" y="146" width="244" height="124" rx="10" fill="#172554" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="148" y="176" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700">Fragment #1</text>
          <text x="148" y="202" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace">Offset = 0</text>
          <text x="148" y="226" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontFamily="monospace">MF = 1 (More Frags)</text>

          <rect x="288" y="146" width="244" height="124" rx="10" fill="#172554" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="410" y="176" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">Fragment #2</text>
          <text x="410" y="202" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace">Offset = StartByte / 8</text>
          <text x="410" y="226" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontFamily="monospace">MF = 1 (More Frags)</text>

          <rect x="550" y="146" width="243" height="124" rx="10" fill="#064e3b" stroke="#34d399" strokeWidth="1.8" />
          <text x="671" y="176" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700">Final Fragment</text>
          <text x="671" y="202" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace">Remaining Bytes</text>
          <text x="671" y="226" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">MF = 0 (Last!)</text>
        </SvgFrame>
      );

    case 'net-udp-vs-tcp':
      return (
        <SvgFrame title="UDP 8-BYTE CONNECTIONLESS HEADER vs TCP 20-BYTE RELIABLE STREAM" accent="#34d399" height={290}>
          <rect x="26" y="54" width="375" height="150" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
          <text x="213" y="80" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="700">UDP HEADER = ONLY 8 BYTES!</text>
          <text x="46" y="110" fill="#cbd5e1" fontSize="11" fontFamily="monospace">[ Src Port 2B ] [ Dst Port 2B ]</text>
          <text x="46" y="132" fill="#cbd5e1" fontSize="11" fontFamily="monospace">[ Length   2B ] [ Checksum 2B ]</text>
          <text x="46" y="164" fill="#6ee7b7" fontSize="11">Zero Handshake • Zero Retransmission • Max Speed!</text>
          <text x="46" y="184" fill="#94a3b8" fontSize="10">DNS (53), DHCP (67/68), NTP (123), VoIP/RTP, QUIC (443)</text>

          <rect x="418" y="54" width="375" height="150" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="605" y="80" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">TCP HEADER = 20+ BYTES</text>
          <text x="438" y="110" fill="#cbd5e1" fontSize="11">• 3-Way Handshake + Sequence &amp; Ack Numbers</text>
          <text x="438" y="134" fill="#cbd5e1" fontSize="11">• Flow Control (rwnd) + Retransmits lost bytes</text>
          <text x="438" y="164" fill="#7dd3fc" fontSize="11">Guaranteed Delivery &amp; In-Order Assembly</text>
          <text x="438" y="184" fill="#94a3b8" fontSize="10">HTTPS (443), SSH (22), SMB (445), SMTP (25)</text>

          <rect x="26" y="218" width="767" height="52" rx="8" fill="#450a0a" stroke="#f43f5e" />
          <text x="46" y="249" fill="#fda4af" fontSize="12" fontWeight="700">
            SECURITY LINK: UDP does not handshake -&gt; Easy IP Spoofing &amp; DDoS Amplification (DNS / NTP / SSDP)!
          </text>
        </SvgFrame>
      );

    case 'net-dhcp-dora':
      return (
        <SvgFrame title="DHCP 4-STEP DORA LEASE PROCESS & ROGUE SERVER SNOOPING DEFENCE" accent="#38bdf8" height={300}>
          {[
            ['D', 'Discover', 'Client: "Any DHCP?" (255.255.255.255)', '#38bdf8', 26],
            ['O', 'Offer', 'Server offers 192.168.10.25/24', '#34d399', 222],
            ['R', 'Request', 'Client picks that offer cleanly', '#fbbf24', 418],
            ['A', 'ACK', 'Lease locked + GW + DNS sent!', '#a78bfa', 614],
          ].map(([l, n, d, c, x]) => (
            <g key={String(l)}>
              <rect x={Number(x)} y="54" width="180" height="106" rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="2" />
              <circle cx={Number(x) + 28} cy="82" r="14" fill={String(c)} />
              <text x={Number(x) + 28} y="87" textAnchor="middle" fill="#020617" fontSize="13" fontWeight="900">{l}</text>
              <text x={Number(x) + 52} y="87" fill="#fff" fontSize="13" fontWeight="700">{n}</text>
              <text x={Number(x) + 14} y="122" fill="#cbd5e1" fontSize="10">{String(d).slice(0, 26)}</text>
              <text x={Number(x) + 14} y="138" fill="#94a3b8" fontSize="10">{String(d).slice(26)}</text>
            </g>
          ))}
          <rect x="26" y="182" width="767" height="92" rx="10" fill="#0c1322" stroke="#f43f5e" strokeWidth="1.6" />
          <text x="46" y="212" fill="#fda4af" fontSize="12" fontWeight="700" fontFamily="monospace">
            FAILURE CLUE: IP = 169.254.x.x (APIPA) means DORA failed! (Check VLAN / Cable / Relay ip helper-address)
          </text>
          <text x="46" y="242" fill="#6ee7b7" fontSize="11" fontFamily="monospace">
            DEFENCE: Switch DHCP Snooping trusts ONLY real uplink port &amp; blocks rogue attacker DHCPOFFER packets!
          </text>
        </SvgFrame>
      );

    case 'net-http-tls':
      return (
        <SvgFrame title="HTTPS / TLS 1.3 CERTIFICATE CHAIN & HYBRID ENCRYPTION TUNNEL" accent="#a78bfa" height={300}>
          <rect x="28" y="58" width="225" height="122" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="140" y="88" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">1. X.509 Cert + CA</text>
          <text x="140" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="11">Browser checks Root CA stamp</text>
          <text x="140" y="134" textAnchor="middle" fill="#7dd3fc" fontSize="11">SAN matches domain name</text>

          <rect x="296" y="58" width="225" height="122" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
          <text x="408" y="88" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="700">2. ECDHE Handshake</text>
          <text x="408" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="11">1-RTT Key Agreement with</text>
          <text x="408" y="134" textAnchor="middle" fill="#fde68a" fontSize="11">Perfect Forward Secrecy (PFS)</text>

          <rect x="564" y="58" width="225" height="122" rx="10" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <text x="676" y="88" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="700">3. Fast AES-256-GCM</text>
          <text x="676" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="11">All HTTP Headers, Cookies &amp;</text>
          <text x="676" y="134" textAnchor="middle" fill="#a7f3d0" fontSize="11">Payloads encrypted fast!</text>

          <line x1="253" y1="118" x2="294" y2="118" stroke="#38bdf8" strokeWidth="2.5" />
          <line x1="521" y1="118" x2="562" y2="118" stroke="#fbbf24" strokeWidth="2.5" />

          <rect x="28" y="202" width="761" height="70" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="48" y="232" fill="#e9d5ff" fontSize="12" fontWeight="700" fontFamily="monospace">
            SECURITY HEADERS: Strict-Transport-Security (HSTS) | Content-Security-Policy (CSP) | Set-Cookie: HttpOnly; Secure
          </text>
          <text x="48" y="254" fill="#94a3b8" fontSize="11">Remember: HTTP Status 2xx=OK, 3xx=Redirect, 4xx=Client Error (401/403/404), 5xx=Server Error!</text>
        </SvgFrame>
      );

    case 'net-email-ssh-smb':
      return (
        <SvgFrame title="EMAIL AUTH (SPF + DKIM + DMARC) & REMOTE ACCESS / FILE PROTOCOLS" accent="#fb7185" height={305}>
          <rect x="26" y="50" width="767" height="106" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="46" y="76" fill="#fbbf24" fontSize="12" fontWeight="700">ANTI-PHISHING EMAIL TRINITY (DNS TXT RECORDS FOR SMTP PORT 25/587):</text>
          <text x="46" y="102" fill="#38bdf8" fontSize="11" fontFamily="monospace">• SPF   : Lists Authorized Sending Server IPs ("Can this IP send mail for @bank.com?")</text>
          <text x="46" y="122" fill="#34d399" fontSize="11" fontFamily="monospace">• DKIM  : Cryptographic Signature inside email header (proves body wasn&apos;t tampered!)</text>
          <text x="46" y="142" fill="#fda4af" fontSize="11" fontFamily="monospace">• DMARC : Receiver Policy (p=none / quarantine / reject) if SPF &amp; DKIM fail!</text>

          <rect x="26" y="172" width="375" height="110" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="46" y="198" fill="#38bdf8" fontSize="12" fontWeight="700">SSH (TCP 22) vs Telnet (TCP 23) vs RDP (3389)</text>
          <text x="46" y="222" fill="#6ee7b7" fontSize="11">• SSH: Encrypted CLI + Ed25519 Keys + Tunneling</text>
          <text x="46" y="242" fill="#fda4af" fontSize="11">• Telnet: 100% Cleartext Passwords in Wireshark!</text>
          <text x="46" y="262" fill="#cbd5e1" fontSize="11">• RDP: GUI remote — NEVER expose raw 3389 to WAN!</text>

          <rect x="418" y="172" width="375" height="110" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
          <text x="438" y="198" fill="#34d399" fontSize="12" fontWeight="700">FTP (21) vs SFTP (22) vs SMB (445)</text>
          <text x="438" y="222" fill="#fda4af" fontSize="11">• FTP: Cleartext | Use SFTP (over SSH 22) instead!</text>
          <text x="438" y="242" fill="#fde68a" fontSize="11">• TFTP (UDP 69): Zero auth (Router firmware/PXE)</text>
          <text x="438" y="262" fill="#cbd5e1" fontSize="11">• SMB (445): Windows Shares — Enable Signing + block WAN!</text>
        </SvgFrame>
      );

    case 'net-wifi-wpa3':
      return (
        <SvgFrame title="WI-FI 2.4/5 GHz CHANNELS & WPA2/WPA3 SECURITY (802.1X RADIUS)" accent="#38bdf8" height={300}>
          <rect x="26" y="52" width="375" height="140" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
          <text x="213" y="76" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">2.4 GHz vs 5/6 GHz SPECTRUM</text>
          <text x="44" y="104" fill="#fde68a" fontSize="11" fontFamily="monospace">2.4 GHz Non-Overlapping = ONLY Ch 1, 6, 11!</text>
          <text x="44" y="128" fill="#cbd5e1" fontSize="11">• Longer range through walls, crowded interference</text>
          <text x="44" y="150" fill="#7dd3fc" fontSize="11">• 5 GHz / 6 GHz = Many wide channels, ultra fast!</text>
          <text x="44" y="172" fill="#94a3b8" fontSize="10">• Shared half-duplex airtime (CSMA/CA collision avoidance)</text>

          <rect x="418" y="52" width="375" height="140" rx="10" fill="#0f172a" stroke="#fb7185" strokeWidth="1.8" />
          <text x="605" y="76" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">WIRELESS SECURITY EVOLUTION</text>
          <text x="436" y="104" fill="#f43f5e" fontSize="11">• WEP / TKIP: Broken in minutes! Never use.</text>
          <text x="436" y="128" fill="#fde68a" fontSize="11">• WPA2-PSK: AES-CCMP (4-Way Handshake sniff risk)</text>
          <text x="436" y="150" fill="#6ee7b7" fontSize="11">• WPA3-SAE: Stops offline dictionary password cracking!</text>
          <text x="436" y="172" fill="#7dd3fc" fontSize="11">• Enterprise 802.1X: Per-user EAP auth via RADIUS AAA!</text>

          <rect x="26" y="210" width="767" height="66" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="46" y="248" fill="#bae6fd" fontSize="12" fontWeight="700">
            SIGNAL CHECK: Good Wi-Fi RSSI = -45 to -65 dBm | Weak Edge = -75 dBm | &lt; -82 dBm drops constantly!
          </text>
        </SvgFrame>
      );

    case 'net-proxy-lb-ids':
      return (
        <SvgFrame title="FORWARD vs REVERSE PROXY, LOAD BALANCER & IDS vs IPS DEPLOYMENT" accent="#a78bfa" height={300}>
          <rect x="26" y="52" width="375" height="145" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="213" y="78" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">FORWARD PROXY vs REVERSE PROXY / LB</text>
          <text x="44" y="106" fill="#7dd3fc" fontSize="11">• Forward Proxy: Protects/filters CLIENTS going out</text>
          <text x="44" y="128" fill="#6ee7b7" fontSize="11">• Reverse Proxy (Nginx): Sits in front of SERVERS (TLS, WAF)</text>
          <text x="44" y="152" fill="#fde68a" fontSize="11">• Load Balancer: Splits traffic across Server Pool (Health Checks)</text>
          <text x="44" y="174" fill="#94a3b8" fontSize="10">Adds X-Forwarded-For header so backend logs real Client IP!</text>

          <rect x="418" y="52" width="375" height="145" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="605" y="78" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">IDS (PASSIVE SENSOR) vs IPS (INLINE)</text>
          <text x="436" y="106" fill="#cbd5e1" fontSize="11">• IDS: Attached to Switch SPAN/TAP copy -&gt; Alerts ONLY</text>
          <text x="436" y="128" fill="#fda4af" fontSize="11">• IPS: Sits INLINE in traffic path -&gt; DROPS attacks live!</text>
          <text x="436" y="152" fill="#6ee7b7" fontSize="11">• Signature-based (Known CVEs) vs Anomaly (Zero-day)</text>
          <text x="436" y="174" fill="#94a3b8" fontSize="10">False Positive in IPS = Accidental business outage!</text>

          <rect x="26" y="212" width="767" height="62" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="46" y="248" fill="#c4b5fd" fontSize="12" fontWeight="700" fontFamily="monospace">
            MEMORY HOOK: Forward Proxy hides Clients from Internet | Reverse Proxy hides Backend Servers from Internet!
          </text>
        </SvgFrame>
      );

    case 'net-firewall-dmz-vpn':
      return (
        <SvgFrame title="STATEFUL FIREWALL, DMZ ZONES, ACL ORDER & IPSEC TUNNEL ARCHITECTURE" accent="#fbbf24" height={310}>
          {[
            ['10', 'PERMIT TCP Any -> DMZ Web:443', '#34d399', 54],
            ['20', 'DENY TCP Any -> Internal LAN (Zero direct WAN)', '#f43f5e', 98],
            ['30', 'PERMIT TCP AdminVPN -> :22 SSH', '#38bdf8', 142],
            ['99', 'IMPLICIT DENY ANY ANY (Hidden Bottom Trap)', '#94a3b8', 186],
          ].map(([id, txt, c, y]) => (
            <g key={String(id)}>
              <rect x="26" y={Number(y)} width="430" height="36" rx="7" fill="#0f172a" stroke={String(c)} strokeWidth="1.7" />
              <text x="40" y={Number(y) + 22} fill={String(c)} fontSize="11" fontWeight="700" fontFamily="monospace">#{id}</text>
              <text x="78" y={Number(y) + 22} fill="#e2e8f0" fontSize="11" fontFamily="monospace">{txt}</text>
            </g>
          ))}
          <rect x="476" y="54" width="316" height="168" rx="10" fill="#0b1324" stroke="#38bdf8" strokeWidth="1.8" />
          <text x="634" y="80" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">3-ZONE DMZ &amp; IPSEC VPN</text>
          <text x="494" y="106" fill="#fda4af" fontSize="11">• Untrusted WAN -&gt; Only enters DMZ (Web)</text>
          <text x="494" y="128" fill="#fde68a" fontSize="11">• DMZ -&gt; Controlled DB query to LAN</text>
          <text x="494" y="150" fill="#6ee7b7" fontSize="11">• IPsec IKEv2 (UDP 500/4500) + ESP Encap</text>
          <text x="494" y="172" fill="#cbd5e1" fontSize="11">• PAT Overload maps 100 LAN IPs -&gt; 1 Public</text>
          <text x="494" y="196" fill="#7dd3fc" fontSize="10">Zero Trust = Never Trust Implicitly by IP Alone!</text>

          <rect x="26" y="236" width="767" height="54" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="46" y="268" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="monospace">
            GOLDEN ACL RULE: Specific rules ALWAYS TOP par, broad rules BOTTOM par — Stateful Conntrack allows ESTABLISHED return!
          </text>
        </SvgFrame>
      );

    case 'net-osi-encap':
      return (
        <SvgFrame title="OSI 7-LAYER CAKE & PACKET ENCAPSULATION (DABBA KE ANDAR DABBA)" accent="#67e8f9" height={315}>
          {[
            ['7. Application', 'HTTP / DNS / SSH', '#38bdf8', 46],
            ['6. Presentation', 'TLS / UTF-8 / JSON', '#818cf8', 80],
            ['5. Session', 'Dialog / Session Sync', '#a78bfa', 114],
            ['4. Transport', '+TCP Ports -> SEGMENT', '#34d399', 148],
            ['3. Network', '+Src/Dst IP -> PACKET', '#fbbf24', 182],
            ['2. Data Link', '+MAC + FCS -> FRAME', '#fb7185', 216],
            ['1. Physical', 'Bits on Copper/Fiber/RF', '#94a3b8', 250],
          ].map(([layer, desc, color, y]) => (
            <g key={String(layer)}>
              <rect x="26" y={Number(y)} width="335" height="28" rx="6" fill="#0f172a" stroke={String(color)} strokeWidth="1.5" />
              <text x="38" y={Number(y) + 18} fill={String(color)} fontSize="12" fontWeight="700" fontFamily="monospace">{layer}</text>
              <text x="168" y={Number(y) + 18} fill="#cbd5e1" fontSize="11">{desc}</text>
            </g>
          ))}
          <text x="410" y="56" fill="#fbbf24" fontSize="12" fontWeight="700" fontFamily="monospace">SENDER ENCAPSULATION FLOW:</text>
          <rect x="410" y="72" width="380" height="205" rx="12" fill="#1e1b4b" stroke="#fb7185" strokeWidth="2" />
          <text x="424" y="92" fill="#fda4af" fontSize="11" fontWeight="700" fontFamily="monospace">L2 FRAME: [SrcMAC | DstMAC] + ... + [FCS]</text>
          <rect x="430" y="106" width="340" height="152" rx="10" fill="#172554" stroke="#fbbf24" strokeWidth="2" />
          <text x="444" y="126" fill="#fde68a" fontSize="11" fontWeight="700" fontFamily="monospace">L3 PACKET: [SrcIP | DstIP | TTL]</text>
          <rect x="450" y="140" width="300" height="98" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <text x="464" y="160" fill="#6ee7b7" fontSize="11" fontWeight="700" fontFamily="monospace">L4 SEGMENT: [SrcPort | DstPort 443]</text>
          <rect x="472" y="176" width="256" height="44" rx="6" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />
          <text x="600" y="202" textAnchor="middle" fill="#e0f2fe" fontSize="13" fontWeight="700" fontFamily="monospace">APP DATA (GET /)</text>
        </SvgFrame>
      );

    case 'net-lan-wan-mac':
      return (
        <SvgFrame title="LAN -> GATEWAY NAT -> WAN (MAC CHANGES EVERY HOP • IP END-TO-END)" accent="#67e8f9" height={300}>
          <rect x="28" y="76" width="150" height="96" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="103" y="104" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">Laptop (LAN)</text>
          <text x="103" y="126" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">192.168.1.50</text>
          <text x="103" y="146" textAnchor="middle" fill="#f472b6" fontSize="11" fontFamily="monospace">MAC: AA:AA</text>
          <line x1="178" y1="124" x2="245" y2="124" stroke="#34d399" strokeWidth="2.5" />
          <rect x="248" y="68" width="200" height="112" rx="10" fill="#172554" stroke="#fbbf24" strokeWidth="2" />
          <text x="348" y="96" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="700">Gateway Router</text>
          <text x="348" y="118" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">LPM + OSPF/BGP</text>
          <text x="348" y="138" textAnchor="middle" fill="#fde68a" fontSize="10">Rewrites L2 MAC + NAT!</text>
          <line x1="448" y1="124" x2="515" y2="124" stroke="#fbbf24" strokeWidth="2.5" />
          <ellipse cx="570" cy="124" rx="52" ry="42" fill="#0f172a" stroke="#a78bfa" strokeWidth="2" strokeDasharray="5 3" />
          <text x="570" y="128" textAnchor="middle" fill="#c4b5fd" fontSize="12" fontWeight="700">Internet</text>
          <line x1="622" y1="124" x2="664" y2="124" stroke="#38bdf8" strokeWidth="2.5" />
          <rect x="666" y="76" width="126" height="96" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
          <text x="729" y="106" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="700">Server</text>
          <text x="729" y="128" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">93.184.216.34</text>
          <rect x="28" y="206" width="764" height="66" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="48" y="234" fill="#f472b6" fontSize="12" fontWeight="700">ROUTING RULE: Longest Prefix Match (/28 beats /24!) • Lowest Admin Distance wins!</text>
          <text x="48" y="256" fill="#38bdf8" fontSize="11">MAC changes per hop | IP shows final destination end-to-end (until NAT)</text>
        </SvgFrame>
      );

    case 'net-arp-spoof':
      return (
        <SvgFrame title="ARP BROADCAST RESOLUTION & ARP SPOOFING (MAN-IN-THE-MIDDLE)" accent="#fb7185" height={295}>
          <rect x="30" y="60" width="170" height="86" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="115" y="90" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">Victim PC</text>
          <text x="115" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">192.168.1.50</text>
          <rect x="610" y="60" width="180" height="86" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
          <text x="700" y="90" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="700">Real Gateway</text>
          <text x="700" y="114" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">192.168.1.1 (GG:GG)</text>
          <line x1="200" y1="84" x2="606" y2="84" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 4" />
          <text x="403" y="74" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700">ARP Broadcast FF:FF:FF: Who has 192.168.1.1?</text>
          <rect x="315" y="168" width="190" height="94" rx="10" fill="#450a0a" stroke="#f43f5e" strokeWidth="2" />
          <text x="410" y="196" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="700">ATTACKER (MitM)</text>
          <text x="410" y="218" textAnchor="middle" fill="#fecdd3" fontSize="11" fontFamily="monospace">MAC: XX:XX (Kali)</text>
          <text x="410" y="240" textAnchor="middle" fill="#fbbf24" fontSize="10">Fake Reply: &quot;I am .1 -&gt; XX:XX!&quot;</text>
          <line x1="315" y1="204" x2="135" y2="148" stroke="#f43f5e" strokeWidth="2.5" />
          <line x1="505" y1="204" x2="680" y2="148" stroke="#f43f5e" strokeWidth="2.5" />
        </SvgFrame>
      );

    case 'net-subnet-pizza':
      return (
        <SvgFrame title="IPv4 SUBNET PIZZA SLICING: 192.168.10.0/24 -> /25 -> /26" accent="#34d399" height={295}>
          <rect x="26" y="62" width="768" height="38" rx="8" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />
          <text x="410" y="86" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontWeight="700" fontFamily="monospace">
            /24 Whole Pizza: .0 (Net) | .1 — .254 (254 usable) | .255 (Broadcast)
          </text>
          <rect x="26" y="126" width="380" height="40" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <text x="216" y="151" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700" fontFamily="monospace">.0/25 (.1–.126, Bcast .127)</text>
          <rect x="414" y="126" width="380" height="40" rx="8" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <text x="604" y="151" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontWeight="700" fontFamily="monospace">.128/25 (.129–.254, Bcast .255)</text>
          {[
            ['.0/26', '.1–.62', 26],
            ['.64/26', '.65–.126', 220],
            ['.128/26', '.129–.190', 414],
            ['.192/26', '.193–.254', 608],
          ].map(([cidr, rng, x]) => (
            <g key={String(cidr)}>
              <rect x={Number(x)} y="196" width="186" height="58" rx="8" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="2" />
              <text x={Number(x) + 93} y="220" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="monospace">{cidr}</text>
              <text x={Number(x) + 93} y="240" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">{rng}</text>
            </g>
          ))}
        </SvgFrame>
      );

    case 'net-tcp-handshake':
      return (
        <SvgFrame title="TCP 3-WAY HANDSHAKE (NORMAL) vs NMAP STEALTH SYN SCAN (-sS)" accent="#67e8f9" height={295}>
          <rect x="26" y="48" width="375" height="225" rx="12" fill="#0b1324" stroke="#34d399" strokeWidth="1.5" />
          <text x="213" y="70" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">NORMAL 3-WAY HANDSHAKE</text>
          <line x1="80" y1="88" x2="80" y2="255" stroke="#334155" strokeWidth="2" />
          <line x1="345" y1="88" x2="345" y2="255" stroke="#334155" strokeWidth="2" />
          <line x1="82" y1="115" x2="340" y2="136" stroke="#38bdf8" strokeWidth="2" />
          <text x="212" y="114" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontFamily="monospace">1. SYN (Seq=100)</text>
          <line x1="342" y1="164" x2="84" y2="184" stroke="#fbbf24" strokeWidth="2" />
          <text x="212" y="164" textAnchor="middle" fill="#fde68a" fontSize="11" fontFamily="monospace">2. SYN+ACK (Ack=101)</text>
          <line x1="82" y1="212" x2="340" y2="232" stroke="#34d399" strokeWidth="2" />
          <text x="212" y="212" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontFamily="monospace">3. ACK -&gt; ESTABLISHED</text>

          <rect x="420" y="48" width="375" height="225" rx="12" fill="#0b1324" stroke="#f43f5e" strokeWidth="1.5" />
          <text x="607" y="70" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">STEALTH SYN SCAN (-sS)</text>
          <line x1="475" y1="88" x2="475" y2="255" stroke="#334155" strokeWidth="2" />
          <line x1="740" y1="88" x2="740" y2="255" stroke="#334155" strokeWidth="2" />
          <line x1="478" y1="115" x2="736" y2="136" stroke="#38bdf8" strokeWidth="2" />
          <text x="607" y="114" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontFamily="monospace">1. SYN Probe</text>
          <line x1="736" y1="164" x2="478" y2="184" stroke="#34d399" strokeWidth="2" />
          <text x="607" y="164" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontFamily="monospace">2. SYN+ACK (OPEN!)</text>
          <line x1="478" y1="212" x2="736" y2="232" stroke="#f43f5e" strokeWidth="2.5" />
          <text x="607" y="212" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700" fontFamily="monospace">3. RST (Abort before full log)</text>
        </SvgFrame>
      );

    case 'net-dns-chain':
      return (
        <SvgFrame title="DNS RECURSIVE CHAIN: RESOLVER -> ROOT (.) -> TLD -> AUTH NS" accent="#67e8f9" height={285}>
          {[
            ['1. Client', 'OS/Hosts Cache', 28, '#38bdf8'],
            ['2. Resolver', '8.8.8.8 / ISP', 190, '#34d399'],
            ['3. Root (.)', 'Points to .com', 352, '#fbbf24'],
            ['4. .com TLD', 'Points to NS', 514, '#a78bfa'],
            ['5. Auth NS', 'Returns Real IP', 676, '#fb7185'],
          ].map(([t, s, x, c]) => (
            <g key={String(t)}>
              <rect x={Number(x)} y="76" width="126" height="96" rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="2" />
              <text x={Number(x) + 63} y="112" textAnchor="middle" fill={String(c)} fontSize="12" fontWeight="700">{t}</text>
              <text x={Number(x) + 63} y="138" textAnchor="middle" fill="#cbd5e1" fontSize="10">{s}</text>
            </g>
          ))}
          <rect x="28" y="200" width="765" height="58" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="48" y="234" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="monospace">
            DNS THREATS: NXDOMAIN Flood = DGA Malware | Giant Subdomains = DNS Tunneling | DNSSEC = Signed Answers!
          </text>
        </SvgFrame>
      );

    // Linux Drawings
    case 'linux-boot-chain':
      return (
        <SvgFrame title="LINUX BOOT SEQUENCE: UEFI -> GRUB2 -> KERNEL -> PID 1 SYSTEMD" accent="#34d399" height={285}>
          {[
            ['1. BIOS/UEFI', 'POST + EFI ESP', '#94a3b8', 26],
            ['2. GRUB2', 'Selects Kernel', '#38bdf8', 222],
            ['3. Kernel', 'vmlinuz + initramfs', '#fbbf24', 418],
            ['4. systemd', 'PID 1 -> Targets', '#34d399', 614],
          ].map(([t, s, c, x]) => (
            <g key={String(t)}>
              <rect x={Number(x)} y="74" width="178" height="96" rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="2" />
              <text x={Number(x) + 89} y="110" textAnchor="middle" fill={String(c)} fontSize="13" fontWeight="700">{t}</text>
              <text x={Number(x) + 89} y="138" textAnchor="middle" fill="#cbd5e1" fontSize="11">{s}</text>
            </g>
          ))}
          <rect x="26" y="198" width="766" height="60" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="46" y="233" fill="#6ee7b7" fontSize="12" fontWeight="700" fontFamily="monospace">
            PERSISTENCE / RECOVERY: /etc/systemd/system/*.service | Boot logs: journalctl -b | dmesg
          </text>
        </SvgFrame>
      );

    case 'linux-fhs-house':
      return (
        <SvgFrame title="LINUX '/' TREE HOUSE MAP & INODE POINTER STRUCTURE" accent="#34d399" height={300}>
          {[
            ['/etc', 'Configs (passwd, sudoers)', '#38bdf8', 26, 56],
            ['/var/log', 'CCTV Logs (auth.log)', '#f43f5e', 222, 56],
            ['/tmp & /dev/shm', 'Public 1777 Drop Zone', '#fbbf24', 418, 56],
            ['/proc', 'Live RAM Kernel X-Ray', '#a78bfa', 614, 56],
            ['Filename -> Inode -> Blocks', 'Hard Link = Same Inode | Soft Link = Path Pointer | Deleted open PID in /proc/<PID>/exe', '#34d399', 26, 178],
          ].map(([t, s, c, x, y], idx) => (
            <g key={String(t)}>
              <rect x={Number(x)} y={Number(y)} width={idx === 4 ? 768 : 180} height={idx === 4 ? 86 : 96} rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="1.8" />
              <text x={Number(x) + (idx === 4 ? 384 : 90)} y={Number(y) + 34} textAnchor="middle" fill={String(c)} fontSize="13" fontWeight="700" fontFamily="monospace">{t}</text>
              <text x={Number(x) + (idx === 4 ? 384 : 90)} y={Number(y) + 60} textAnchor="middle" fill="#cbd5e1" fontSize="11">{s}</text>
            </g>
          ))}
        </SvgFrame>
      );

    case 'linux-pipes-streams':
      return (
        <SvgFrame title="STANDARD STREAMS (0 STDIN, 1 STDOUT, 2 STDERR) & PIPE CHAINING" accent="#38bdf8" height={295}>
          <rect x="28" y="84" width="146" height="76" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="101" y="114" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">0: STDIN (&lt;)</text>
          <text x="101" y="138" textAnchor="middle" fill="#cbd5e1" fontSize="11">Keyboard / Pipe</text>
          <rect x="228" y="72" width="180" height="100" rx="12" fill="#172554" stroke="#34d399" strokeWidth="2" />
          <text x="318" y="114" textAnchor="middle" fill="#34d399" fontSize="14" fontWeight="700" fontFamily="monospace">[ COMMAND ]</text>
          <text x="318" y="138" textAnchor="middle" fill="#cbd5e1" fontSize="11">grep / awk / sed</text>
          <rect x="466" y="54" width="322" height="60" rx="10" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <text x="627" y="80" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700">1: STDOUT (&gt;, &gt;&gt;, | next_cmd)</text>
          <text x="627" y="100" textAnchor="middle" fill="#cbd5e1" fontSize="11">Normal Output</text>
          <rect x="466" y="134" width="322" height="60" rx="10" fill="#450a0a" stroke="#f43f5e" strokeWidth="2" />
          <text x="627" y="160" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">2: STDERR (2&gt; err.log or 2&gt;&amp;1)</text>
          <text x="627" y="180" textAnchor="middle" fill="#fecdd3" fontSize="11">Errors! Always put &gt; file BEFORE 2&gt;&amp;1</text>
          <rect x="28" y="216" width="760" height="50" rx="8" fill="#0c1322" stroke="#334155" />
          <text x="48" y="246" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="monospace">
            TRIAGE PIPE: grep &quot;Failed&quot; /var/log/auth.log | awk &apos;&#123;print $11&#125;&apos; | sort | uniq -c | sort -nr | head -5
          </text>
        </SvgFrame>
      );

    case 'linux-perms-421':
      return (
        <SvgFrame title="LINUX CHMOD 4-2-1 BITMASK, SUID/STICKY & KERNEL EVALUATION" accent="#34d399" height={295}>
          {[
            ['OWNER (u)', 'r w x = 4+2+1 = 7', '#38bdf8', 28],
            ['GROUP (g)', 'r - x = 4+0+1 = 5', '#34d399', 288],
            ['OTHER (o)', 'r - - = 4+0+0 = 4', '#fbbf24', 548],
          ].map(([w, b, c, x]) => (
            <g key={String(w)}>
              <rect x={Number(x)} y="54" width="242" height="78" rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="2" />
              <text x={Number(x) + 121} y="82" textAnchor="middle" fill={String(c)} fontSize="13" fontWeight="700">{w}</text>
              <text x={Number(x) + 121} y="110" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700" fontFamily="monospace">{b}</text>
            </g>
          ))}
          {[
            ['1. UID 0?', 'Root Bypasses', '#a78bfa', 28],
            ['2. Owner?', 'Match -> STOP!', '#38bdf8', 222],
            ['3. Group?', 'Match -> STOP!', '#34d399', 416],
            ['4. Other', 'Fallback bits', '#fbbf24', 610],
          ].map(([s, n, c, x]) => (
            <g key={String(s)}>
              <rect x={Number(x)} y="176" width="180" height="80" rx="10" fill="#0b1324" stroke={String(c)} strokeWidth="1.8" />
              <text x={Number(x) + 90} y="208" textAnchor="middle" fill={String(c)} fontSize="12" fontWeight="700">{s}</text>
              <text x={Number(x) + 90} y="234" textAnchor="middle" fill="#cbd5e1" fontSize="11">{n}</text>
            </g>
          ))}
        </SvgFrame>
      );

    case 'linux-auth-shadow':
      return (
        <SvgFrame title="/ETC/PASSWD (PUBLIC ID) vs /ETC/SHADOW (ROOT HASH VAULT) & SUDO" accent="#fb7185" height={285}>
          <rect x="28" y="56" width="370" height="126" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="48" y="84" fill="#38bdf8" fontSize="12" fontWeight="700">/etc/passwd (World Readable)</text>
          <text x="48" y="112" fill="#cbd5e1" fontSize="11" fontFamily="monospace">alice:x:1001:1001::/home/alice:/bin/bash</text>
          <text x="48" y="138" fill="#fde68a" fontSize="11">Alert Trap: Any user with UID=0 != root = Backdoor!</text>

          <rect x="418" y="56" width="370" height="126" rx="10" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
          <text x="438" y="84" fill="#fda4af" fontSize="12" fontWeight="700">/etc/shadow (Root/Shadow Only)</text>
          <text x="438" y="112" fill="#cbd5e1" fontSize="11" fontFamily="monospace">alice:$6$salt$hash...:19800:0:99999:7:::</text>
          <text x="438" y="138" fill="#6ee7b7" fontSize="11">($6$=SHA-512, $y$=yescrypt, *=Locked)</text>

          <rect x="28" y="200" width="760" height="58" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="48" y="234" fill="#6ee7b7" fontSize="12" fontWeight="700" fontFamily="monospace">
            CHECK PRIVILEGE ESCALATION: sudo -l (allowed sudo commands) | last / lastb (logins &amp; brute-force fails)
          </text>
        </SvgFrame>
      );

    case 'linux-proc-signals':
      return (
        <SvgFrame title="LINUX PROCESS TREE (PID 1 -> FORK/EXEC) & SIGNALS (-15 vs -9)" accent="#fbbf24" height={285}>
          <rect x="30" y="64" width="210" height="86" rx="10" fill="#0f172a" stroke="#a78bfa" strokeWidth="2" />
          <text x="135" y="96" textAnchor="middle" fill="#c4b5fd" fontSize="13" fontWeight="700">PID 1: systemd</text>
          <text x="135" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="11">Starts all Daemons &amp; Reaps Z</text>
          <rect x="275" y="64" width="220" height="86" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="385" y="96" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">fork() + exec()</text>
          <text x="385" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="11">Clone Child -&gt; Load Binary</text>
          <rect x="530" y="58" width="260" height="190" rx="12" fill="#0b1324" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="660" y="88" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">SIGNALS CHEAT MAP</text>
          <text x="550" y="120" fill="#34d399" fontSize="11" fontFamily="monospace">kill -15 (SIGTERM): Save &amp; Exit</text>
          <text x="550" y="152" fill="#f43f5e" fontSize="11" fontFamily="monospace">kill -9  (SIGKILL): Force Kill</text>
          <text x="550" y="184" fill="#38bdf8" fontSize="11" fontFamily="monospace">kill -1  (SIGHUP) : Reload Cfg</text>
          <rect x="30" y="176" width="465" height="72" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="48" y="216" fill="#6ee7b7" fontSize="11" fontFamily="monospace">ps auxf (tree) | ss -tulnp (ports+PIDs) | ls -la /proc/PID/exe</text>
        </SvgFrame>
      );

    case 'linux-logging-auditd':
    case 'bash-scripting-flow':
      return (
        <SvgFrame
          title={
            id === 'bash-scripting-flow'
              ? 'DEFENSIVE BASH SCRIPTING (SET -EUO PIPEFAIL, QUOTING & EXIT CODES)'
              : 'LINUX LOGGING (/VAR/LOG, JOURNALD) & AUDITD AUID FORENSICS'
          }
          accent="#34d399"
          height={285}
        >
          {id === 'bash-scripting-flow' ? (
            <g>
              <rect x="28" y="60" width="370" height="130" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
              <text x="48" y="88" fill="#34d399" fontSize="12" fontWeight="700">GOLDEN SCRIPT HEADER:</text>
              <text x="48" y="116" fill="#fff" fontSize="12" fontFamily="monospace">#!/usr/bin/env bash</text>
              <text x="48" y="140" fill="#fde68a" fontSize="12" fontFamily="monospace">set -euo pipefail</text>
              <text x="48" y="166" fill="#cbd5e1" fontSize="11">Exits cleanly on error / unset var / broken pipe!</text>
              <rect x="418" y="60" width="370" height="130" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="438" y="88" fill="#38bdf8" fontSize="12" fontWeight="700">ESSENTIAL BASH SYMBOLS:</text>
              <text x="438" y="116" fill="#cbd5e1" fontSize="11" fontFamily="monospace">$1, $2 = Args | $# = Arg Count | $@ = All</text>
              <text x="438" y="140" fill="#6ee7b7" fontSize="11" fontFamily="monospace">$? = Exit Code (0 = Success) | Always &quot;$var&quot;</text>
              <text x="438" y="166" fill="#fda4af" fontSize="11">Use [[ $a == $b ]] for strings &amp; -eq for ints!</text>
              <rect x="28" y="206" width="760" height="52" rx="8" fill="#0c1322" stroke="#334155" />
              <text x="48" y="236" fill="#fde68a" fontSize="12" fontFamily="monospace">
                trap &apos;rm -f &quot;$TMP&quot;&apos; EXIT  # Auto cleanup even if script aborts or Ctrl+C pressed!
              </text>
            </g>
          ) : (
            <g>
              <rect x="28" y="60" width="760" height="128" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
              <text x="48" y="88" fill="#fbbf24" fontSize="12" fontWeight="700">WHY AUDITD CATCHES ROOT MASQUERADING:</text>
              <text x="48" y="118" fill="#7dd3fc" fontSize="12" fontFamily="monospace">type=SYSCALL auid=1002 uid=0 euid=0 comm=&quot;cat&quot; key=&quot;shadow_read&quot;</text>
              <text x="48" y="146" fill="#6ee7b7" fontSize="11">auid=1002 STAYS PINNED to original login user even after sudo turns uid=0!</text>
              <text x="48" y="170" fill="#cbd5e1" fontSize="11">Logs: /var/log/auth.log | journalctl -u ssh --since today | ausearch -k shadow_read</text>
              <rect x="28" y="204" width="760" height="54" rx="8" fill="#0c1322" stroke="#334155" />
              <text x="48" y="236" fill="#fda4af" fontSize="12" fontWeight="700">HARDENING: SSH Key-Only Auth + Disable Root Login + UFW/nftables Default Deny Inbound!</text>
            </g>
          )}
        </SvgFrame>
      );

    // Windows, Python, C, Excel (keep clean dedicated frames!)
    case 'win-uac-token':
      return (
        <SvgFrame title="WINDOWS UAC SPLIT TOKEN, INTEGRITY LEVELS & NTFS ACL PRECEDENCE" accent="#38bdf8" height={295}>
          {[
            ['SYSTEM (S-1-5-18)', 'OS Core Kernel Rights', '#f43f5e', 54],
            ['High Integrity', 'Elevated Admin (UAC Prompt)', '#fbbf24', 102],
            ['Medium Integrity', 'Standard User + Filtered Admin', '#38bdf8', 150],
            ['Low Integrity', 'Sandboxed Browser / Edge Tabs', '#34d399', 198],
          ].map(([l, d, c, y]) => (
            <g key={String(l)}>
              <rect x="30" y={Number(y)} width="435" height="38" rx="8" fill="#0f172a" stroke={String(c)} strokeWidth="1.8" />
              <text x="48" y={Number(y) + 23} fill={String(c)} fontSize="12" fontWeight="700">{l}</text>
              <text x="205" y={Number(y) + 23} fill="#cbd5e1" fontSize="11">{d}</text>
            </g>
          ))}
          <rect x="490" y="54" width="300" height="182" rx="12" fill="#0b1324" stroke="#fbbf24" strokeWidth="1.8" />
          <text x="640" y="86" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">NTFS ACL RULE ORDER</text>
          <text x="510" y="120" fill="#f43f5e" fontSize="12" fontWeight="700">1. Explicit DENY (ALWAYS WINS!)</text>
          <text x="510" y="150" fill="#34d399" fontSize="12" fontWeight="700">2. Explicit ALLOW</text>
          <text x="510" y="180" fill="#94a3b8" fontSize="12">3. Inherited Permissions</text>
          <text x="510" y="212" fill="#cbd5e1" fontSize="10">Split Token = Safe Medium by default</text>
        </SvgFrame>
      );

    case 'win-registry-cabinet':
      return (
        <SvgFrame title="WINDOWS REGISTRY 5-HIVE CABINET & OFFLINE FORENSICS TRAP" accent="#38bdf8" height={285}>
          {[
            ['HKLM\\SYSTEM', 'Services + Select\\Current', '#38bdf8', 28],
            ['HKLM\\SAM', 'Local Users & NTLM Hashes', '#f43f5e', 290],
            ['HKLM\\SOFTWARE', 'Apps + Run Keys', '#fbbf24', 552],
          ].map(([k, d, c, x]) => (
            <g key={String(k)}>
              <rect x={Number(x)} y="58" width="240" height="106" rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="2" />
              <text x={Number(x) + 120} y="96" textAnchor="middle" fill={String(c)} fontSize="13" fontWeight="700" fontFamily="monospace">{k}</text>
              <text x={Number(x) + 120} y="126" textAnchor="middle" fill="#cbd5e1" fontSize="11">{d}</text>
            </g>
          ))}
          <rect x="28" y="188" width="764" height="72" rx="10" fill="#0c1322" stroke="#34d399" />
          <text x="48" y="218" fill="#34d399" fontSize="12" fontWeight="700" fontFamily="monospace">USER HIVE (HKCU) = C:\Users\&lt;user&gt;\NTUSER.DAT | UserAssist = ROT13</text>
          <text x="48" y="242" fill="#fde68a" fontSize="11" fontFamily="monospace">Offline Trap: Read Select\Current inside SYSTEM to map ControlSet001/002!</text>
        </SvgFrame>
      );

    case 'win-soc-events':
      return (
        <SvgFrame title="WINDOWS EVENT LOG & SYSMON SOC DETECTION KILL-CHAIN" accent="#38bdf8" height={285}>
          {[
            ['4625 / 4624', 'Logon Fail / OK', '#38bdf8', 28],
            ['4688 + Sys 1', 'Process + CmdLine', '#34d399', 222],
            ['Sysmon 3', 'Outbound C2 IP:Port', '#fbbf24', 416],
            ['1102 / 104', 'ALERT: Log Cleared!', '#f43f5e', 610],
          ].map(([e, l, c, x]) => (
            <g key={String(e)}>
              <rect x={Number(x)} y="60" width="180" height="102" rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="2" />
              <text x={Number(x) + 90} y="100" textAnchor="middle" fill={String(c)} fontSize="13" fontWeight="700" fontFamily="monospace">{e}</text>
              <text x={Number(x) + 90} y="130" textAnchor="middle" fill="#cbd5e1" fontSize="11">{l}</text>
            </g>
          ))}
          <rect x="28" y="190" width="762" height="70" rx="10" fill="#0c1322" stroke="#334155" />
          <text x="48" y="220" fill="#6ee7b7" fontSize="12" fontWeight="700" fontFamily="monospace">ALERT FORMULA: svchost != services.exe OR PowerShell -EncodedCommand = HIGH CONFIDENCE</text>
          <text x="48" y="244" fill="#cbd5e1" fontSize="11" fontFamily="monospace">Get-WinEvent -FilterHashtable @&#123;LogName=&apos;Security&apos;; Id=4625,1102&#125; -MaxEvents 20</text>
        </SvgFrame>
      );

    case 'win-ad-kerberos':
      return (
        <SvgFrame title="ACTIVE DIRECTORY GPO PRECEDENCE (LSDOU) & KERBEROS TGT/TGS (PORT 88)" accent="#fbbf24" height={285}>
          <rect x="28" y="54" width="370" height="132" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="48" y="82" fill="#38bdf8" fontSize="12" fontWeight="700">KERBEROS TICKET FLOW (Port 88):</text>
          <text x="48" y="110" fill="#cbd5e1" fontSize="11">1. AS-REQ -&gt; KDC gives Wristband (TGT)</text>
          <text x="48" y="132" fill="#6ee7b7" fontSize="11">2. TGS-REQ -&gt; Get Ride Ticket (Service TGS)</text>
          <text x="48" y="154" fill="#fda4af" fontSize="11">Clock Skew &gt; 5 mins breaks Kerberos auth!</text>

          <rect x="418" y="54" width="370" height="132" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
          <text x="438" y="82" fill="#fbbf24" fontSize="12" fontWeight="700">GPO ORDER (LSDOU):</text>
          <text x="438" y="110" fill="#cbd5e1" fontSize="11">Local -&gt; Site -&gt; Domain -&gt; OU (Closest OU wins)</text>
          <text x="438" y="132" fill="#fde68a" fontSize="11">Enforced (No Override) beats Block Inheritance!</text>
          <text x="438" y="154" fill="#fda4af" fontSize="11">Kerberoasting = Any user requests TGS -&gt; offline crack</text>

          <rect x="28" y="204" width="760" height="54" rx="8" fill="#0c1322" stroke="#334155" />
          <text x="48" y="236" fill="#c4b5fd" fontSize="12" fontWeight="700">AD HIERARCHY: Forest -&gt; Domain Tree -&gt; Organizational Unit (OU) -&gt; GPO Links</text>
        </SvgFrame>
      );

    case 'win-boot-arch':
    case 'win-ps-pipeline':
      return (
        <SvgFrame
          title={
            id === 'win-ps-pipeline'
              ? 'POWERSHELL OBJECT PIPELINE vs LEGACY TEXT SPLITTING'
              : 'WINDOWS BOOT CHAIN & TRUSTED PROCESS HIERARCHY'
          }
          accent="#38bdf8"
          height={285}
        >
          {id === 'win-ps-pipeline' ? (
            <g>
              <rect x="28" y="62" width="760" height="128" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
              <text x="48" y="90" fill="#34d399" fontSize="12" fontWeight="700">POWERSHELL PIPES LIVE .NET OBJECTS (NOT FLAT TEXT!):</text>
              <text x="48" y="120" fill="#7dd3fc" fontSize="12" fontFamily="monospace">Get-Process | Where-Object CPU -gt 50 | Select-Object Name, Id, Path</text>
              <text x="48" y="152" fill="#fde68a" fontSize="11">Use $_ inside script blocks + ALWAYS add -ErrorAction Stop inside try &#123; &#125; catch &#123; &#125;!</text>
              <rect x="28" y="206" width="760" height="52" rx="8" fill="#0c1322" stroke="#334155" />
              <text x="48" y="236" fill="#cbd5e1" fontSize="11" fontFamily="monospace">Verb-Noun standard: Get-Service, Get-WinEvent, Get-NetTCPConnection, Export-Csv -NoTypeInformation</text>
            </g>
          ) : (
            <g>
              {[
                ['1. UEFI/Bootmgr', 'winload.exe', '#94a3b8', 26],
                ['2. ntoskrnl', 'Windows Kernel', '#38bdf8', 184],
                ['3. smss->wininit', 'Startup Mgr', '#34d399', 342],
                ['4. services.exe', 'svchost.exe', '#fbbf24', 500],
                ['5. lsass.exe', 'Credentials', '#f43f5e', 658],
              ].map(([t, s, c, x]) => (
                <g key={String(t)}>
                  <rect x={Number(x)} y="66" width="144" height="102" rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="2" />
                  <text x={Number(x) + 72} y="106" textAnchor="middle" fill={String(c)} fontSize="11" fontWeight="700">{t}</text>
                  <text x={Number(x) + 72} y="132" textAnchor="middle" fill="#cbd5e1" fontSize="11">{s}</text>
                </g>
              ))}
              <rect x="26" y="196" width="776" height="58" rx="10" fill="#0c1322" stroke="#334155" />
              <text x="46" y="230" fill="#7dd3fc" fontSize="12" fontWeight="700" fontFamily="monospace">
                BASELINE RULE: lsass.exe parent = wininit.exe (only 1!) | svchost.exe parent = services.exe (System32)
              </text>
            </g>
          )}
        </SvgFrame>
      );

    case 'py-memory-structs':
    case 'py-crypto-hash':
      return (
        <SvgFrame
          title={
            id === 'py-crypto-hash'
              ? 'PYTHON HASHLIB SHA-256 CHUNKED FIM & HMAC TAMPER SEAL'
              : 'PYTHON COLLECTIONS & DEQUE BRUTE-FORCE SLIDING WINDOW'
          }
          accent="#fbbf24"
          height={280}
        >
          {id === 'py-crypto-hash' ? (
            <g>
              <rect x="30" y="64" width="210" height="86" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="135" y="98" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">File / Msg (64KB)</text>
              <text x="135" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="11">Constant RAM Stream</text>
              <rect x="300" y="64" width="215" height="86" rx="10" fill="#172554" stroke="#fbbf24" strokeWidth="2" />
              <text x="407" y="98" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="700">SHA-256 + Key</text>
              <text x="407" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="11">1-bit change = Avalanche</text>
              <rect x="575" y="64" width="215" height="86" rx="10" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
              <text x="682" y="98" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="700">64-Hex / HMAC</text>
              <text x="682" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="11">hmac.compare_digest()</text>
              <rect x="30" y="182" width="760" height="62" rx="10" fill="#0c1322" stroke="#334155" />
              <text x="50" y="218" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="monospace">
                FIM: Save baseline hashes -&gt; Compare daily -&gt; Mismatch = File modified! Never use == for HMAC!
              </text>
            </g>
          ) : (
            <g>
              {[
                ['List []', 'Ordered • Mutable', '#38bdf8', 28],
                ['Dict {k:v}', 'O(1) Lookup • .get()', '#34d399', 222],
                ['Set {}', 'Unique Only • O(1)', '#fbbf24', 416],
                ['deque()', 'O(1) popleft() Window', '#a78bfa', 610],
              ].map(([t, s, c, x]) => (
                <g key={String(t)}>
                  <rect x={Number(x)} y="60" width="180" height="86" rx="10" fill="#0f172a" stroke={String(c)} strokeWidth="2" />
                  <text x={Number(x) + 90} y="94" textAnchor="middle" fill={String(c)} fontSize="13" fontWeight="700" fontFamily="monospace">{t}</text>
                  <text x={Number(x) + 90} y="120" textAnchor="middle" fill="#cbd5e1" fontSize="11">{s}</text>
                </g>
              ))}
              <rect x="28" y="176" width="762" height="68" rx="10" fill="#0c1322" stroke="#334155" />
              <text x="48" y="216" fill="#c4b5fd" fontSize="12" fontWeight="700" fontFamily="monospace">
                SLIDING WINDOW (A3): [t1..t5] within 60s -&gt; Alert! Old timestamps evicted in O(1) via popleft()!
              </text>
            </g>
          )}
        </SvgFrame>
      );

    case 'c-ram-pointers':
    case 'c-dsa-visuals':
      return (
        <SvgFrame
          title={
            id === 'c-dsa-visuals'
              ? 'C DATA STRUCTURES: STACK (LIFO), LINKED LIST (->next) & SORTED BST'
              : 'C RAM MEMORY APARTMENT & POINTERS (*p, **q, malloc/free)'
          }
          accent="#a78bfa"
          height={285}
        >
          {id === 'c-dsa-visuals' ? (
            <g>
              <rect x="30" y="60" width="230" height="185" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="145" y="88" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">STACK (LIFO)</text>
              <rect x="70" y="106" width="150" height="30" rx="5" fill="#0c4a6e" stroke="#38bdf8" />
              <text x="145" y="126" textAnchor="middle" fill="#fff" fontSize="12" fontFamily="monospace">45 &lt;- TOP</text>
              <rect x="70" y="144" width="150" height="30" rx="5" fill="#1e293b" />
              <text x="145" y="164" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontFamily="monospace">30</text>
              <rect x="285" y="60" width="250" height="185" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
              <text x="410" y="88" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="700">LINKED LIST</text>
              <text x="410" y="138" textAnchor="middle" fill="#a7f3d0" fontSize="13" fontFamily="monospace">[10|*]-&gt;[25|*]-&gt;NULL</text>
              <rect x="560" y="60" width="230" height="185" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
              <text x="675" y="88" textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="700">BST (Sorted Tree)</text>
              <circle cx="675" cy="128" r="16" fill="#422006" stroke="#fbbf24" />
              <text x="675" y="133" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">50</text>
              <circle cx="620" cy="180" r="14" fill="#1e293b" stroke="#38bdf8" />
              <text x="620" y="185" textAnchor="middle" fill="#7dd3fc" fontSize="11">30</text>
              <circle cx="730" cy="180" r="14" fill="#1e293b" stroke="#34d399" />
              <text x="730" y="185" textAnchor="middle" fill="#6ee7b7" fontSize="11">70</text>
              <text x="675" y="226" textAnchor="middle" fill="#6ee7b7" fontSize="11">Inorder = Always Sorted!</text>
            </g>
          ) : (
            <g>
              <rect x="30" y="58" width="230" height="188" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
              <text x="145" y="84" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">RAM 4-FLOOR MAP</text>
              <text x="48" y="114" fill="#fda4af" fontSize="11" fontFamily="monospace">Stack ↓ : Locals + RetAddr</text>
              <text x="48" y="144" fill="#34d399" fontSize="11" fontFamily="monospace">Heap ↑  : malloc() / free()</text>
              <text x="48" y="174" fill="#fbbf24" fontSize="11" fontFamily="monospace">Data    : Globals</text>
              <text x="48" y="204" fill="#94a3b8" fontSize="11" fontFamily="monospace">Text    : Compiled Code</text>
              <rect x="290" y="58" width="500" height="188" rx="10" fill="#0b1324" stroke="#a78bfa" strokeWidth="2" />
              <text x="540" y="84" textAnchor="middle" fill="#c4b5fd" fontSize="12" fontWeight="700">POINTER MAP: int x = 42; int *p = &amp;x;</text>
              <rect x="320" y="108" width="135" height="60" rx="8" fill="#064e3b" stroke="#34d399" />
              <text x="387" y="134" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700" fontFamily="monospace">x = 42</text>
              <text x="387" y="154" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">@ 0x7ff0</text>
              <rect x="510" y="108" width="165" height="60" rx="8" fill="#172554" stroke="#38bdf8" />
              <text x="592" y="134" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700" fontFamily="monospace">int *p = 0x7ff0</text>
              <text x="592" y="154" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">*p == 42</text>
              <line x1="510" y1="138" x2="458" y2="138" stroke="#fbbf24" strokeWidth="2.5" />
              <text x="540" y="212" textAnchor="middle" fill="#fda4af" fontSize="11" fontWeight="700" fontFamily="monospace">
                ALWAYS: free(ptr); ptr = NULL; (prevents Use-After-Free!)
              </text>
            </g>
          )}
        </SvgFrame>
      );

    case 'excel-grid-formulas':
    default:
      return (
        <SvgFrame title="EXCEL COORDINATES ($A$1 LOCK PIN), XLOOKUP & PIVOT ENGINE" accent="#fb7185" height={285}>
          <rect x="30" y="56" width="350" height="190" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
          <text x="205" y="84" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">PINNED $B$1 (F4) vs RELATIVE A2</text>
          <text x="52" y="114" fill="#cbd5e1" fontSize="11" fontFamily="monospace">| B1 Tax | 18%  | &lt;-- PINNED!  |</text>
          <text x="52" y="142" fill="#7dd3fc" fontSize="11" fontFamily="monospace">| Row 2  | 1000 | =B2*$B$1=180 |</text>
          <text x="52" y="170" fill="#7dd3fc" fontSize="11" fontFamily="monospace">| Row 3  |  500 | =B3*$B$1= 90 |</text>
          <text x="52" y="214" fill="#6ee7b7" fontSize="11">Drag down: Row shifts, $B$1 STAYS LOCKED!</text>
          <rect x="410" y="56" width="380" height="190" rx="10" fill="#0b1324" stroke="#fb7185" strokeWidth="2" />
          <text x="600" y="84" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">CORE EXCEL WORKFLOW</text>
          <text x="430" y="116" fill="#38bdf8" fontSize="11" fontFamily="monospace">1. Clean : =TRIM(PROPER(A2))</text>
          <text x="430" y="144" fill="#34d399" fontSize="11" fontFamily="monospace">2. Logic : =IF(B2&gt;=40,&quot;Pass&quot;,&quot;Fail&quot;)</text>
          <text x="430" y="172" fill="#fbbf24" fontSize="11" fontFamily="monospace">3. Lookup: =XLOOKUP(ID, ColA, ColD)</text>
          <text x="430" y="200" fill="#fda4af" fontSize="11" fontFamily="monospace">4. Pivot : Ctrl+T -&gt; PivotTable + Slicers</text>
        </SvgFrame>
      );
    case 'eng-sentence-boxes':
      return (
        <SvgFrame title="3-BOX ENGLISH FORMULA: WHO + ACTION + WHAT" accent="#34d399" height={280}>
          <rect x="28" y="52" width="175" height="90" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="115" y="82" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">1. WHO (Kaun)</text>
          <text x="115" y="110" textAnchor="middle" fill="#fff" fontSize="12" fontFamily="monospace">I / We / He / She</text>
          <text x="220" y="102" fill="#94a3b8" fontSize="20" fontWeight="700">+</text>
          <rect x="242" y="52" width="225" height="90" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
          <text x="354" y="82" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">2. ACTION (Beech Mein!)</text>
          <text x="354" y="110" textAnchor="middle" fill="#fff" fontSize="12" fontFamily="monospace">drink / drinks (-s He/She)</text>
          <text x="484" y="102" fill="#94a3b8" fontSize="20" fontWeight="700">+</text>
          <rect x="506" y="52" width="286" height="90" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
          <text x="649" y="82" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">3. WHAT + WHERE/WHEN</text>
          <text x="649" y="110" textAnchor="middle" fill="#fff" fontSize="12" fontFamily="monospace">fresh tea every morning.</text>
          <rect x="28" y="166" width="764" height="84" rx="10" fill="#091322" stroke="#334155" strokeWidth="1.5" />
          <text x="48" y="196" fill="#fda4af" fontSize="12" fontFamily="monospace">Hindi Order  : Main (Who)  roz chai (What)  peeta hoon (Action).</text>
          <text x="48" y="226" fill="#6ee7b7" fontSize="12" fontFamily="monospace">English Order: I (Who)  drink (Action)  tea every morning (What)!</text>
        </SvgFrame>
      );
    case 'eng-time-wheel':
      return (
        <SvgFrame title="TIME SWITCH: YESTERDAY / TODAY / TOMORROW + DID RULE" accent="#fbbf24" height={280}>
          <rect x="28" y="54" width="240" height="105" rx="10" fill="#0f172a" stroke="#f472b6" strokeWidth="2" />
          <text x="148" y="80" textAnchor="middle" fill="#f472b6" fontSize="12" fontWeight="700">YESTERDAY (Beeta Kal)</text>
          <text x="148" y="108" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace">I called / saw / went</text>
          <text x="148" y="134" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontFamily="monospace">I didn&apos;t SEE (Plain!)</text>
          <rect x="290" y="54" width="240" height="105" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="410" y="80" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">TODAY / ROZ</text>
          <text x="410" y="108" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace">I speak / He speaks</text>
          <text x="410" y="134" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontFamily="monospace">I have a question (No -ing!)</text>
          <rect x="552" y="54" width="240" height="105" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
          <text x="672" y="80" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">TOMORROW (Aane Wala Kal)</text>
          <text x="672" y="108" textAnchor="middle" fill="#fff" fontSize="11" fontFamily="monospace">I will meet / call</text>
          <text x="672" y="134" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontFamily="monospace">will + Plain Verb ONLY!</text>
          <rect x="28" y="180" width="764" height="68" rx="10" fill="#1e1b2e" stroke="#fbbf24" strokeWidth="1.5" />
          <text x="410" y="210" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700">GOLDEN GUARD RULE: DID / DIDN&apos;T / WILL / CAN / MUST ke baad hamesha PLAIN VERB!</text>
          <text x="410" y="232" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontFamily="monospace">Did you EAT? (NOT ate)  |  I didn&apos;t GO (NOT went)  |  I will CALL (NOT calling)</text>
        </SvgFrame>
      );
    case 'eng-preposition-pyramid':
      return (
        <SvgFrame title="PREPOSITIONS PYRAMID: AT -> ON -> IN + FOR vs SINCE" accent="#38bdf8" height={290}>
          <polygon points="210,56 90,235 330,235" fill="#0b1324" stroke="#38bdf8" strokeWidth="2" />
          <line x1="150" y1="145" x2="270" y2="145" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="120" y1="190" x2="300" y2="190" stroke="#34d399" strokeWidth="1.5" />
          <text x="210" y="122" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">AT (10:30 AM)</text>
          <text x="210" y="174" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">ON (Monday / Bus)</text>
          <text x="210" y="220" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">IN (2026 / Room / City)</text>
          <rect x="370" y="56" width="420" height="180" rx="10" fill="#0b1324" stroke="#a78bfa" strokeWidth="2" />
          <text x="580" y="86" textAnchor="middle" fill="#c4b5fd" fontSize="12" fontWeight="700">DURATION vs START POINT</text>
          <text x="392" y="120" fill="#34d399" fontSize="12" fontFamily="monospace">FOR   = Total Count (for 2 hours / 3 months)</text>
          <text x="392" y="150" fill="#fbbf24" fontSize="12" fontFamily="monospace">SINCE = Exact Start (since 9 AM / Monday)</text>
          <text x="392" y="182" fill="#38bdf8" fontSize="12" fontFamily="monospace">WITH  = Companion/Tool (wrote with a pen)</text>
          <text x="392" y="212" fill="#fda4af" fontSize="12" fontFamily="monospace">BY    = Travel / Doer (went by train)</text>
        </SvgFrame>
      );
    case 'eng-intro-bridge':
      return (
        <SvgFrame title="60-SECOND SELF-INTRO &amp; INTERVIEW ANSWER BRIDGE" accent="#a78bfa" height={280}>
          <rect x="28" y="54" width="236" height="115" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <text x="146" y="80" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">1. PRESENT (15 sec)</text>
          <text x="146" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="11">My name is...</text>
          <text x="146" y="132" textAnchor="middle" fill="#cbd5e1" fontSize="11">I am from... / Graduated...</text>
          <rect x="292" y="54" width="236" height="115" rx="10" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
          <text x="410" y="80" textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="700">2. SKILLS &amp; WORK (25 sec)</text>
          <text x="410" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="11">Projects, Daily Practice</text>
          <text x="410" y="132" textAnchor="middle" fill="#cbd5e1" fontSize="11">Tools + Problem Solving</text>
          <rect x="556" y="54" width="236" height="115" rx="10" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
          <text x="674" y="80" textAnchor="middle" fill="#fbbf24" fontSize="12" fontWeight="700">3. GOAL / FIT (15 sec)</text>
          <text x="674" y="110" textAnchor="middle" fill="#cbd5e1" fontSize="11">Looking to grow in...</text>
          <text x="674" y="132" textAnchor="middle" fill="#cbd5e1" fontSize="11">Quick learner &amp; team fit!</text>
          <rect x="28" y="190" width="764" height="62" rx="10" fill="#091322" stroke="#a78bfa" strokeWidth="1.5" />
          <text x="410" y="218" textAnchor="middle" fill="#e9d5ff" fontSize="12" fontWeight="700">ANSWER FORMULA: 1. Clear Answer -&gt; 2. Real Example -&gt; 3. Polite Close</text>
          <text x="410" y="238" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontFamily="monospace">Skip &quot;Myself...&quot; &amp; family trivia — speak clearly with calm pauses!</text>
        </SvgFrame>
      );
  }
}

export function VisualDiagramView({ topic }: VisualDiagramViewProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="my-5 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-400">
            <Layers className="h-3.5 w-3.5" />
            TOPIC VISUAL DRAWING &amp; INTUITION
          </div>
          <h3 className="mt-0.5 text-base font-bold text-white">{topic.title}</h3>
          <p className="text-xs text-zinc-400">{topic.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-zinc-500 hover:text-white"
        >
          {expanded ? 'Hide Drawing' : 'Show Drawing'}
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3.5 space-y-3">
          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#050914] p-2">
            {renderSvgDrawing(topic.id)}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Lightbulb className="h-3.5 w-3.5" />
                Samjho (Easy Analogy)
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-amber-100">{topic.analogy}</p>
            </div>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <Brain className="h-3.5 w-3.5" />
                Yaad Rakhne Ki Trick
              </div>
              <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-emerald-100">
                {topic.memoryHook}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
