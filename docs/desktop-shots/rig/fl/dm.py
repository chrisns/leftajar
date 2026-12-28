"""Start fake_dmserver with policies.json. No Chrome settings are changed."""
import sys,os,json,subprocess,time
sys.path.insert(0,'/usr/local/share/policy-test-tool')
import orchestrator as o
os.makedirs('/usr/local/lab/dm',exist_ok=True)
o.Orchestrator('x').generate_policy_blob('/usr/local/lab/policies.json','/usr/local/lab/dm')
import base64,chrome_settings_pb2 as C
b=json.load(open('/usr/local/lab/dm/policy.json')); u=C.ChromeSettingsProto(); u.ParseFromString(base64.b64decode(b['policies'][0]['value']))
for k,v in json.load(open('/usr/local/lab/policies.json')).get('sub1',{}).items():
    w=getattr(u.subProto1,k); getattr(w,k).entries.extend(v); w.policy_options.mode=0; print('sub1',k)
b['policies'][0]['value']=base64.b64encode(u.SerializeToString()).decode(); json.dump(b,open('/usr/local/lab/dm/policy.json','w'))
if sys.argv[1:]==['blob']: sys.exit()
r,w=os.pipe()
subprocess.Popen([o.FAKE_DMSERVER_PATH,'--policy-blob-path=/usr/local/lab/dm/policy.json','--client-state-path=/usr/local/lab/dm/state.json','--startup-pipe=%d'%w],pass_fds=[w],stdin=subprocess.DEVNULL,stdout=open('/usr/local/lab/dm.log','w'),stderr=subprocess.STDOUT,start_new_session=True)
os.close(w); i=json.loads(os.fdopen(r).read()); u='http://%s:%s/device_management'%(i['host'],i['port']); open('/usr/local/lab/dm.url','w').write(u); print(u)
