"""login.py [keep] [nodev] [user=x] [flag=--x]... LAB_PASSWORD is the pretend user's password: use the test image's own, in tools/chromeos-vm/rig/askpass.sh."""
import sys,os
sys.path.insert(0,'/usr/local/autotest/bin')
import common
from autotest_lib.client.common_lib.cros import chrome
a=sys.argv[1:]; user=([x[5:] for x in a if x.startswith('user=')] or ['tast-user@managedchrome.com'])[0]; gid=([x[4:] for x in a if x.startswith('gid=')] or ['1234567890'])[0]
args=['--device-management-url=http://127.0.0.1:6112/device_management','--disable-policy-key-verification','--enterprise-enable-initial-enrollment=never','--enterprise-enable-state-determination=never','--remote-debugging-port=0']
if 'nodev' not in a: args.append('--force-devtools-available')
args+=[x[5:] for x in a if x.startswith('flag=')]
chrome.Chrome(extra_browser_args=args, username=user, password=os.environ['LAB_PASSWORD'], gaia_id=gid, expect_policy_fetch='nofetch' not in a and 'keep' not in a, disable_gaia_services='gaia' not in a, clear_enterprise_policy=False, dont_override_profile='keep' in a, num_tries=1, autotest_ext='at' in a)
print('LOGGED IN',flush=True); os._exit(0)
