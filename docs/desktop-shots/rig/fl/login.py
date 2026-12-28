"""login.py [keep] [extra chrome flags...] LAB_PASSWORD is the pretend user's password: use the test image's own, in tools/chromeos-vm/rig/askpass.sh."""
import sys,os
sys.path.insert(0,'/usr/local/autotest/bin')
import common
from autotest_lib.client.common_lib.cros import chrome
a=sys.argv[1:]; keep='keep' in a; extra=[x for x in a if x.startswith('--')]
args=['--device-management-url='+open('/usr/local/lab/dm.url').read(),'--disable-policy-key-verification','--enterprise-enable-initial-enrollment=never','--enterprise-enable-state-determination=never','--remote-debugging-port=0','--force-devtools-available']+extra
cr=chrome.Chrome(extra_browser_args=args, username='tast-user@managedchrome.com', password=os.environ['LAB_PASSWORD'], gaia_id='1234567890', expect_policy_fetch=True, disable_gaia_services=True, clear_enterprise_policy=False, dont_override_profile=keep, num_tries=1)
print('LOGGED IN', flush=True); os._exit(0)
