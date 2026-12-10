export const TICKETS = [
  {
    id: "D2-01",
    day: 2,
    priority: "Medium",
    objective: "Obj 1.4 — Management Consoles",
    title: "New 1TB SSD isn't showing up in File Explorer",
    requester: "Elena Rostova",
    department: "Media & Design",
    description:
      "Hey IT! I just installed a brand-new 1TB internal SSD in my workstation for extra project storage. I booted back into Windows, and the drive shows up in BIOS, but when I open File Explorer I only see my C: drive. Did I get a dead drive?",
    clues: `> System Check:
- BIOS/UEFI detects: Samsung 990 PRO 1TB (Healthy)
- File Explorer shows: Local Disk (C:) only
- Disk Management (diskmgmt.msc) shows:
  Disk 1 | Unknown | 931.51 GB | Not Initialized | Unallocated`,
    instructorKey: {
      rootCause:
        "Brand-new drives are uninitialized and unformatted out of the box, so Windows File Explorer will not display them until they are prepared.",
      technicalSteps: [
        "Open Disk Management via Win + R -> diskmgmt.msc.",
        "Right-click Disk 1 and select Initialize Disk (choose GPT for modern UEFI systems / drives > 2TB, or MBR for legacy).",
        "Right-click the Unallocated space and choose New Simple Volume.",
        "Assign a drive letter (e.g., D:) and format with NTFS."
      ],
      modelCustomerReply:
        "Hi Elena — good news, your new SSD isn't dead! Brand-new drives just need a quick one-time setup in Windows before they appear in File Explorer. I'll hop on and initialize, partition, and format the drive in Disk Management so it shows up as your new D: drive in just a couple of minutes."
    }
  },
  {
    id: "D2-02",
    day: 2,
    priority: "High",
    objective: "Obj 1.5 — Network Command-Line Tools",
    title: "Can reach internal server by IP, but not by hostname",
    requester: "Devon Brooks",
    department: "Operations",
    description:
      "I can't get to our internal scheduling portal at portal.corp.local or any websites in Chrome. Oddly, my coworker gave me the server's IP address (10.10.20.15) and that loads fine. Is the network down?",
    clues: `C:\\Users\\dbrooks> ping 10.10.20.15
Reply from 10.10.20.15: bytes=32 time=2ms TTL=128 (0% loss)

C:\\Users\\dbrooks> ping portal.corp.local
Ping request could not find host portal.corp.local. Please check the name and try again.

C:\\Users\\dbrooks> ipconfig /all (excerpt)
   IPv4 Address. . . . . . : 10.10.20.44
   Subnet Mask . . . . . . : 255.255.255.0
   Default Gateway . . . . : 10.10.20.1
   DNS Servers . . . . . . : 10.10.99.99

C:\\Users\\dbrooks> nslookup portal.corp.local
DNS request timed out. (Server: UnKnown, Address: 10.10.99.99)`,
    instructorKey: {
      rootCause:
        "DNS name resolution failure. IP connectivity works (ping to 10.10.20.15 succeeds), but the adapter is pointing to an unreachable/misconfigured DNS server (10.10.99.99).",
      technicalSteps: [
        "Confirm IP connectivity vs. name resolution using ping <IP> vs. ping <hostname>.",
        "Verify DNS settings with ipconfig /all and test queries with nslookup.",
        "Correct the DNS server address in Network Connections (ncpa.cpl) or switch DNS back to Obtain automatically via DHCP.",
        "Run ipconfig /flushdns and re-test with nslookup portal.corp.local."
      ],
      modelCustomerReply:
        "Hi Devon — the network itself is up, which is why the IP address still works. Your computer is just pointing to the wrong DNS address book, so it can't translate website names into IP addresses. Let's update your DNS settings back to automatic and clear your DNS cache—you'll be back online right away."
    }
  },
  {
    id: "D2-03",
    day: 2,
    priority: "Medium",
    objective: "Obj 1.7 — Windows Networking & Firewall",
    title: "Can't see shared folders or run accounting app on office Wi-Fi",
    requester: "Priya Nair",
    department: "Accounting",
    description:
      "I just got back from a client trip and reconnected to the office Wi-Fi. Now I can't access our shared drive (\\\\FILESRV01\\Accounting) and our desktop accounting app says it's blocked from connecting to the local database.",
    clues: `> Network & Internet Settings:
- Connected to: Corp-Office-5G
- Network Profile Type: Public network (Recommended)
- Network Discovery: Turned OFF
- File and Printer Sharing: Turned OFF
- Windows Defender Firewall: Blocking inbound connections for AccountingApp.exe on Public profile`,
    instructorKey: {
      rootCause:
        "The office network is set to the Public network profile, which disables Network Discovery/File Sharing and applies strict Windows Defender Firewall rules that block the accounting app.",
      technicalSteps: [
        "Open Settings -> Network & Internet -> Wi-Fi -> Corp-Office-5G properties.",
        "Change the Network Profile Type from Public to Private (or verify Domain profile if domain-joined).",
        "Enable Network Discovery and File and Printer Sharing for the Private profile so UNC paths (\\\\FILESRV01\\Accounting) work.",
        "Open Windows Defender Firewall -> Allow an app through the firewall and ensure AccountingApp.exe is allowed on Private/Domain (not Public)."
      ],
      modelCustomerReply:
        "Hi Priya — welcome back! When your laptop reconnected to office Wi-Fi, Windows marked it as a 'Public' network (like a coffee shop), which automatically locks down shared folders and local apps for safety. I'll switch your office Wi-Fi back to a Private profile and verify the firewall exception for your accounting app so everything reconnects."
    }
  },
  {
    id: "D2-04",
    day: 2,
    priority: "High",
    objective: "Obj 3.1 — Troubleshoot Windows OS Problems",
    title: "Black screen right after installing a graphics driver update",
    requester: "Marcus Vance",
    department: "Engineering",
    description:
      "Windows prompted me to install a new graphics driver update this morning. After it restarted, I see the Windows logo spin, and then the screen goes completely black. I can still hear Windows sounds, and the power light is solid.",
    clues: `> Observed Symptoms:
- POST and Windows boot logo display normally
- Screen turns black right before the sign-in screen
- Keyboard shortcut (START + CTRL + SHIFT + B) produces a beep, but screen remains black
- No hardware changes were made; issue started immediately after GPU driver update`,
    instructorKey: {
      rootCause:
        "Corrupted or incompatible graphics driver update preventing the graphical shell from rendering properly.",
      technicalSteps: [
        "Trigger Windows Recovery Environment (WinRE) via two interrupted boots or Shift + Restart (if sign-in is reachable).",
        "Navigate to Troubleshoot -> Advanced Options -> Startup Settings -> Restart -> select Safe Mode (loads basic display drivers).",
        "Open Device Manager (devmgmt.msc) -> Display adapters -> Properties -> Driver tab -> click Roll Back Driver (or uninstall the faulty driver).",
        "If issues persist, run sfc /scannow from an elevated Command Prompt to check OS file integrity or use System Restore (rstrui.exe)."
      ],
      modelCustomerReply:
        "Hi Marcus — since your PC still makes sounds and shows the boot logo, your files and hardware are fine; the new graphics driver just isn't playing nicely with Windows. We'll boot into Safe Mode using basic display drivers and roll that update back to the previous working version so your screen comes right back."
    }
  }
];
