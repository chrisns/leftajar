# LAB_PASSWORD is the pretend user's password: use the test image's own, in tools/chromeos-vm/rig/askpass.sh.
import sys, time, os
sys.path.insert(0,'/usr/local/autotest/bin')
import common
from autotest_lib.client.common_lib.cros import chrome
url=[l for l in open('/etc/chrome_dev.conf').read().split('\n') if 'device-management-url' in l][0]
args=[url,'--disable-policy-key-verification','--enterprise-enable-initial-enrollment=never','--enterprise-enable-state-determination=never','--remote-debugging-port=0','--force-devtools-available']
keep=sys.argv[1:]==['keep']
cr=chrome.Chrome(extra_browser_args=args, username='tast-user@managedchrome.com', password=os.environ['LAB_PASSWORD'], gaia_id='1234567890', expect_policy_fetch=True, disable_gaia_services=True, clear_enterprise_policy=False, dont_override_profile=keep, num_tries=1)
print('LOGGED IN', flush=True)
os._exit(0)
