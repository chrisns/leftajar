#!/bin/bash
# ChromiumOS test VM, run inside the lab container as /vm/vm.sh. No ports leave the container. Base image is read-only at /base/base.bin.
set -e
cd /vm
[ -f disk.qcow2 ] || qemu-img create -f qcow2 -F raw -b /base/base.bin disk.qcow2 20G
exec qemu-system-x86_64 -name cros-test -m 4G -smp 3 -enable-kvm -cpu host \
  -device virtio-rng-pci -device virtio-scsi-pci,id=scsi -device scsi-hd,drive=hd,bootindex=0 \
  -drive if=none,id=hd,file=disk.qcow2,format=qcow2,cache=writeback \
  -device virtio-net,netdev=user0 -netdev user,id=user0,hostfwd=tcp:127.0.0.1:2222-:22 \
  -vga virtio -display none -vnc 127.0.0.1:0 \
  -device usb-ehci,id=ehci -device usb-tablet -device virtio-keyboard-pci \
  -serial file:/vm/serial.log -monitor unix:/vm/monitor.sock,server,nowait -qmp unix:/vm/qmp.sock,server,nowait
