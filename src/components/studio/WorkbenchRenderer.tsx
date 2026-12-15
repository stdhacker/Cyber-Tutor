import type { WorkbenchId } from '../../types/studio';
import { CPointersDsLab } from '../workbenches/coding/CPointersDsLab';
import { PythonSecurityLab } from '../workbenches/coding/PythonSecurityLab';
import { ExcelFormulaChartLab } from '../workbenches/excel/ExcelFormulaChartLab';
import { EnglishSpokenCoachLab } from '../workbenches/english/EnglishSpokenCoachLab';
import { BashRegexLab } from '../workbenches/linux/BashRegexLab';
import { LinuxIncidentTerminalLab } from '../workbenches/linux/LinuxIncidentTerminalLab';
import { PermissionsAclLab } from '../workbenches/linux/PermissionsAclLab';
import { SystemdAuditLab } from '../workbenches/linux/SystemdAuditLab';
import { CloudProxyK8sLab } from '../workbenches/networking/CloudProxyK8sLab';
import { DnsDhcpLab } from '../workbenches/networking/DnsDhcpLab';
import { FirewallAclDnsLab } from '../workbenches/networking/FirewallAclDnsLab';
import { ForensicsWebEtaLab } from '../workbenches/networking/ForensicsWebEtaLab';
import { HostPcapIrLab } from '../workbenches/networking/HostPcapIrLab';
import { HttpPcapWlanLab } from '../workbenches/networking/HttpPcapWlanLab';
import { L2DdosLateralLab } from '../workbenches/networking/L2DdosLateralLab';
import { SocZeekSuricataLab } from '../workbenches/networking/SocZeekSuricataLab';
import { SplunkThreatHuntLab } from '../workbenches/networking/SplunkThreatHuntLab';
import { SubnetCidrLab } from '../workbenches/networking/SubnetCidrLab';
import { SwitchVlanNatLab } from '../workbenches/networking/SwitchVlanNatLab';
import { TcpUdpHandshakeLab } from '../workbenches/networking/TcpUdpHandshakeLab';
import { TlsVpnEmailLab } from '../workbenches/networking/TlsVpnEmailLab';
import { TopologyPacketLab } from '../workbenches/networking/TopologyPacketLab';
import { TunnelPerfTriageLab } from '../workbenches/networking/TunnelPerfTriageLab';
import { ActiveDirectoryKerberosLab } from '../workbenches/windows/ActiveDirectoryKerberosLab';
import { WindowsCliAclRegistryLab } from '../workbenches/windows/WindowsCliAclRegistryLab';
import { WindowsEventTriageLab } from '../workbenches/windows/WindowsEventTriageLab';

export function WorkbenchRenderer({
  id,
  allowSpeech = true,
}: {
  id: WorkbenchId;
  allowSpeech?: boolean;
}) {
  switch (id) {
    case 'net-topology':
      return <TopologyPacketLab />;
    case 'net-routing-vlan':
      return <SwitchVlanNatLab />;
    case 'net-subnet':
      return <SubnetCidrLab />;
    case 'net-tcp':
      return <TcpUdpHandshakeLab />;
    case 'net-dns-dhcp':
      return <DnsDhcpLab />;
    case 'net-tls-vpn-email':
      return <TlsVpnEmailLab />;
    case 'net-http-wlan':
      return <HttpPcapWlanLab />;
    case 'net-defence':
      return <FirewallAclDnsLab />;
    case 'net-cloud-k8s-proxy':
      return <CloudProxyK8sLab />;
    case 'net-tunnel-triage':
      return <TunnelPerfTriageLab />;
    case 'net-pcap-host-ir':
      return <HostPcapIrLab />;
    case 'net-l2-ddos-lateral':
      return <L2DdosLateralLab />;
    case 'net-soc-siem':
      return <SocZeekSuricataLab />;
    case 'net-splunk-hunting':
      return <SplunkThreatHuntLab />;
    case 'net-web-forensics':
      return <ForensicsWebEtaLab />;
    case 'linux-terminal':
      return <LinuxIncidentTerminalLab />;
    case 'linux-perms':
      return <PermissionsAclLab />;
    case 'linux-bash':
      return <BashRegexLab />;
    case 'linux-systemd-logs':
      return <SystemdAuditLab />;
    case 'win-events':
      return <WindowsEventTriageLab />;
    case 'win-cli-reg':
      return <WindowsCliAclRegistryLab />;
    case 'win-ad-kerberos':
      return <ActiveDirectoryKerberosLab />;
    case 'python-sec':
      return <PythonSecurityLab />;
    case 'c-memory':
      return <CPointersDsLab />;
    case 'excel-lab':
      return <ExcelFormulaChartLab />;
    case 'eng-coach-lab':
      return <EnglishSpokenCoachLab allowSpeech={allowSpeech} />;
  }
}
