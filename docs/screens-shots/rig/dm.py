"""dm.py gen POL.json : rewrite the blob. dm.py start : start fake_dmserver on 6112 detached."""
import sys,json,base64,os,subprocess
sys.path.insert(0,'/usr/local/share/policy-test-tool')
import blob_generator as g, chrome_settings_pb2, chrome_device_policy_pb2
D='/usr/local/shots/dm'; os.makedirs(D,exist_ok=True)
if sys.argv[1]=='gen':
    p=json.load(open(sys.argv[2])); u=chrome_settings_pb2.ChromeSettingsProto(); g.apply_user_policies(p['user'],u)
    o={'policy_user':'tast-user@managedchrome.com','managed_users':['*'],'policies':[{'policy_type':'google/chromeos/user','value':base64.b64encode(u.SerializeToString()).decode()}]}
    if p.get('ext'): o['external_policies']=[{'policy_type':'google/chrome/extension','entity_id':i,'value':base64.b64encode(json.dumps({k:{'Value':v} for k,v in d.items()}).encode()).decode()} for i,d in p['ext'].items()]
    if p.get('device'):
        d=chrome_device_policy_pb2.ChromeDeviceSettingsProto(); g.apply_device_policies(p['device'],d,g.generate_device_policy_schema(g.POLICY_TEST_TOOL_PATH+'/manual_device_policy_proto_map.yaml'))
        o['policies'].append({'policy_type':'google/chromeos/device','value':base64.b64encode(d.SerializeToString()).decode()})
    o.update(p.get('raw',{}))
    open(D+'/policy.json.tmp','w').write(json.dumps(o,indent=1)); os.rename(D+'/policy.json.tmp',D+'/policy.json'); print('blob written')
else:
    subprocess.Popen(['/usr/local/libexec/chrome-binary-tests/fake_dmserver','--policy-blob-path='+D+'/policy.json','--client-state-path='+D+'/state.json','--log-path='+D+'/dm.log','--min-log-level=0','--port=6112'],stdin=subprocess.DEVNULL,stdout=open(D+'/out.log','a'),stderr=subprocess.STDOUT,start_new_session=True)
